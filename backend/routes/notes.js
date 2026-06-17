const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

// Middleware d'authentification
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        req.user = { id: 1 };
        return next();
    }
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        req.user = { id: 1 };
        next();
    }
};

router.use(verifyToken);

// GET /api/notes/matieres
router.get('/matieres', async (req, res) => {
    try {
        const matieres = await db.query('SELECT * FROM matieres ORDER BY nom');
        res.json(matieres);
    } catch (error) {
        console.error('Erreur matieres:', error);
        res.json([]);
    }
});

// GET /api/notes/types
router.get('/types', async (req, res) => {
    try {
        const types = await db.query('SELECT * FROM types_evaluation ORDER BY trimestre, id');
        res.json(types);
    } catch (error) {
        console.error('Erreur types:', error);
        res.json([]);
    }
});

// GET /api/notes/eleve/:eleveId
router.get('/eleve/:eleveId', async (req, res) => {
    try {
        const notes = await db.query(`
            SELECT n.*, m.nom as matiere, m.coefficient, t.nom as type_evaluation, t.ponderation
            FROM notes n
            JOIN matieres m ON n.matiere_id = m.id
            JOIN types_evaluation t ON n.type_evaluation_id = t.id
            WHERE n.eleve_id = ? AND n.valide = true
            ORDER BY m.nom, t.trimestre
        `, [req.params.eleveId]);
        
        const moyennes = {};
        notes.forEach(n => {
            if (!moyennes[n.matiere]) {
                moyennes[n.matiere] = { total: 0, coeff: n.coefficient, count: 0 };
            }
            moyennes[n.matiere].total += n.valeur;
            moyennes[n.matiere].count++;
        });
        
        const resultat = Object.keys(moyennes).map(matiere => ({
            matiere,
            moyenne: (moyennes[matiere].total / moyennes[matiere].count).toFixed(2),
            coefficient: moyennes[matiere].coeff
        }));
        
        res.json({ notes, moyennes: resultat });
    } catch (error) {
        console.error('Erreur notes eleve:', error);
        res.json({ notes: [], moyennes: [] });
    }
});

// GET /api/notes/classe/:classeId/:trimestre
router.get('/classe/:classeId/:trimestre', async (req, res) => {
    try {
        const eleves = await db.query(`
            SELECT e.id, CONCAT(u.nom, ' ', u.prenom) as nom, c.nom as classe
            FROM eleves e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            WHERE e.classe_id = ?
            ORDER BY u.nom
        `, [req.params.classeId]);
        
        for (let eleve of eleves) {
            const notes = await db.query(`
                SELECT n.valeur, m.coefficient
                FROM notes n
                JOIN matieres m ON n.matiere_id = m.id
                JOIN types_evaluation t ON n.type_evaluation_id = t.id
                WHERE n.eleve_id = ? AND t.trimestre = ? AND n.valide = true
            `, [eleve.id, req.params.trimestre]);
            
            let total = 0, coeffTotal = 0;
            notes.forEach(n => {
                total += n.valeur * n.coefficient;
                coeffTotal += n.coefficient;
            });
            eleve.moyenne = coeffTotal > 0 ? (total / coeffTotal).toFixed(2) : 0;
        }
        
        eleves.sort((a, b) => b.moyenne - a.moyenne);
        eleves.forEach((e, idx) => e.rang = idx + 1);
        
        res.json(eleves);
    } catch (error) {
        console.error('Erreur classement:', error);
        res.json([]);
    }
});

// POST /api/notes - Saisir une note
router.post('/', async (req, res) => {
    const { eleve_id, matiere_id, type_evaluation_id, valeur, trimestre } = req.body;
    
    console.log('=== POST /api/notes ===');
    console.log('Données reçues:', { eleve_id, matiere_id, type_evaluation_id, valeur, trimestre });
    
    if (!eleve_id || !matiere_id || !type_evaluation_id || valeur === undefined) {
        return res.status(400).json({ error: 'Données manquantes' });
    }
    
    if (valeur < 0 || valeur > 20) {
        return res.status(400).json({ error: 'La note doit être entre 0 et 20' });
    }
    
    try {
        const existing = await db.query(`
            SELECT id FROM notes 
            WHERE eleve_id = ? AND matiere_id = ? AND type_evaluation_id = ?
        `, [eleve_id, matiere_id, type_evaluation_id]);
        
        if (existing && existing.length > 0) {
            await db.query(`
                UPDATE notes SET valeur = ?, date_saisie = NOW()
                WHERE id = ?
            `, [valeur, existing[0].id]);
            console.log('Note mise à jour, ID:', existing[0].id);
        } else {
            const result = await db.query(`
                INSERT INTO notes (eleve_id, matiere_id, type_evaluation_id, valeur, saisie_par, valide, date_saisie)
                VALUES (?, ?, ?, ?, ?, true, NOW())
            `, [eleve_id, matiere_id, type_evaluation_id, valeur, req.user?.id || 1]);
            console.log('Note insérée, ID:', result.insertId);
        }
        
        // Alerte note faible
        if (valeur < 10) {
            const eleve = await db.query(`
                SELECT u.nom, u.prenom, u.telephone, c.nom as classe
                FROM eleves e
                JOIN utilisateurs u ON e.utilisateur_id = u.id
                JOIN classes c ON e.classe_id = c.id
                WHERE e.id = ?
            `, [eleve_id]);
            
            const matiere = await db.query('SELECT nom FROM matieres WHERE id = ?', [matiere_id]);
            
            if (eleve && eleve.length > 0 && eleve[0].telephone) {
                console.log(`📱 ALERTE: ${eleve[0].nom} ${eleve[0].prenom} (${eleve[0].classe}) a eu ${valeur}/20 en ${matiere[0]?.nom || '?'}`);
            }
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur insertion note:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/notes/bulletin/:eleveId/:trimestre - Version professionnelle avec QR Code (CORRIGÉ)
router.get('/bulletin/:eleveId/:trimestre', async (req, res) => {
    try {
        const eleve = await db.query(`
            SELECT e.id, e.matricule, u.nom, u.prenom, c.nom as classe, n.nom as niveau
            FROM eleves e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            JOIN niveaux n ON e.niveau_id = n.id
            WHERE e.id = ?
        `, [req.params.eleveId]);
        
        if (!eleve || eleve.length === 0) {
            return res.status(404).json({ error: 'Élève non trouvé' });
        }
        
        const notes = await db.query(`
            SELECT m.nom as matiere, ROUND(AVG(n.valeur), 2) as moyenne, m.coefficient
            FROM notes n
            JOIN matieres m ON n.matiere_id = m.id
            JOIN types_evaluation t ON n.type_evaluation_id = t.id
            WHERE n.eleve_id = ? AND t.trimestre = ? AND n.valide = true
            GROUP BY m.id
            ORDER BY m.nom
        `, [req.params.eleveId, req.params.trimestre]);
        
        // Convertir les moyennes en nombres (correction)
        const matieresDetails = notes.map(n => ({
            matiere: n.matiere,
            moyenne: parseFloat(n.moyenne) || 0,
            coefficient: n.coefficient
        }));
        
        // Utiliser le générateur professionnel
        const { genererBulletin } = require('../services/bulletinGenerator');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=bulletin_${eleve[0].nom}_${eleve[0].prenom}_T${req.params.trimestre}.pdf`);
        
        await genererBulletin(eleve[0], matieresDetails, req.params.trimestre, res);
        
        // Sauvegarder le bulletin en BDD
        const moyenneGenerale = matieresDetails.reduce((acc, m) => acc + m.moyenne * m.coefficient, 0) / 
                                matieresDetails.reduce((acc, m) => acc + m.coefficient, 0);
        
        await db.query(`
            INSERT INTO bulletins (eleve_id, trimestre, annee_scolaire, moyenne_generale, date_generation)
            VALUES (?, ?, '2024-2025', ?, NOW())
        `, [req.params.eleveId, req.params.trimestre, moyenneGenerale.toFixed(2)]);
        
    } catch (error) {
        console.error('Erreur génération bulletin:', error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/notes/bulletins/:eleveId
router.get('/bulletins/:eleveId', async (req, res) => {
    try {
        const bulletins = await db.query(`
            SELECT * FROM bulletins
            WHERE eleve_id = ?
            ORDER BY trimestre
        `, [req.params.eleveId]);
        res.json(bulletins);
    } catch (error) {
        res.json([]);
    }
});

// GET /api/notes/stats/eleve/:eleveId
router.get('/stats/eleve/:eleveId', async (req, res) => {
    try {
        const stats = await db.query(`
            SELECT 
                m.nom as matiere,
                AVG(n.valeur) as moyenne,
                COUNT(n.id) as nb_notes,
                MAX(n.valeur) as max,
                MIN(n.valeur) as min
            FROM notes n
            JOIN matieres m ON n.matiere_id = m.id
            WHERE n.eleve_id = ? AND n.valide = true
            GROUP BY m.id
        `, [req.params.eleveId]);
        res.json(stats);
    } catch (error) {
        res.json([]);
    }
});

module.exports = router;