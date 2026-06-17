const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

const verifyParent = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token manquant' });
    
    const token = authHeader.split(' ')[1];
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'parent') {
            return res.status(403).json({ error: 'Accès réservé aux parents' });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide' });
    }
};

router.get('/enfants', verifyParent, async (req, res) => {
    try {
        const enfants = await db.query(`
            SELECT e.id, e.matricule, u.nom, u.prenom, u.telephone, c.nom as classe, n.nom as niveau,
                   pe.lien
            FROM parent_eleve pe
            JOIN eleves e ON pe.eleve_id = e.id
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            JOIN niveaux n ON e.niveau_id = n.id
            WHERE pe.parent_id = ?
        `, [req.user.id]);
        res.json(enfants);
    } catch (error) {
        res.json([]);
    }
});

router.get('/notes/:eleveId', verifyParent, async (req, res) => {
    try {
        const notes = await db.query(`
            SELECT n.*, m.nom as matiere, m.coefficient, t.nom as type_evaluation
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
        res.json({ notes: [], moyennes: [] });
    }
});

router.get('/absences/:eleveId', verifyParent, async (req, res) => {
    try {
        const absences = await db.query(`
            SELECT a.*, u.nom as signale_par_nom
            FROM absences a
            JOIN utilisateurs u ON a.signale_par = u.id
            WHERE a.eleve_id = ?
            ORDER BY a.date DESC
        `, [req.params.eleveId]);
        res.json(absences);
    } catch (error) {
        res.json([]);
    }
});

router.get('/paiements/:eleveId', verifyParent, async (req, res) => {
    try {
        const paiements = await db.query(`
            SELECT p.*, f.libelle, f.montant as montant_du
            FROM paiements p
            JOIN frais_scolaires f ON p.frais_id = f.id
            WHERE p.eleve_id = ?
            ORDER BY p.date_paiement DESC
        `, [req.params.eleveId]);
        res.json(paiements);
    } catch (error) {
        res.json([]);
    }
});

router.get('/stats/:eleveId', verifyParent, async (req, res) => {
    try {
        const moyenne = await db.query(`
            SELECT ROUND(AVG(n.valeur), 2) as moyenne
            FROM notes n
            WHERE n.eleve_id = ? AND n.valide = true
        `, [req.params.eleveId]);
        
        const absences = await db.query(`
            SELECT COUNT(*) as count
            FROM absences
            WHERE eleve_id = ? AND date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        `, [req.params.eleveId]);
        
        res.json({
            moyenne: moyenne[0]?.moyenne || 0,
            absences: absences[0]?.count || 0,
            rang: 0
        });
    } catch (error) {
        res.json({ moyenne: 0, absences: 0, rang: 0 });
    }
});

module.exports = router;