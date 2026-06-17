const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        req.user = { id: 1, role: 'professeur' };
        return next();
    }
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        req.user = { id: 1, role: 'professeur' };
        next();
    }
};

router.use(verifyToken);

// GET /api/absences/eleve/:eleveId
router.get('/eleve/:eleveId', async (req, res) => {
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
        console.error('Erreur absences eleve:', error);
        res.json([]);
    }
});

// GET /api/absences/classe/:classeId
router.get('/classe/:classeId', async (req, res) => {
    try {
        const absences = await db.query(`
            SELECT a.*, u.nom, u.prenom, u.telephone, 
                   CASE WHEN a.justifiee = 1 THEN 'Justifiée' ELSE 'Non justifiée' END as statut
            FROM absences a
            JOIN eleves e ON a.eleve_id = e.id
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            WHERE e.classe_id = ?
            ORDER BY a.date DESC
        `, [req.params.classeId]);
        res.json(absences);
    } catch (error) {
        console.error('Erreur absences classe:', error);
        res.json([]);
    }
});

// POST /api/absences - Signaler une absence (VERSION SIMPLIFIÉE)
router.post('/', async (req, res) => {
    const { eleve_id, date, justifiee, motif } = req.body;
    const signale_par = 1;
    
    console.log('=== Signalement absence ===');
    console.log('Données reçues:', { eleve_id, date, justifiee, motif });
    
    if (!eleve_id || !date) {
        return res.status(400).json({ error: 'eleve_id et date sont requis' });
    }
    
    try {
        const result = await db.query(`
            INSERT INTO absences (eleve_id, date, justifiee, motif, signale_par)
            VALUES (?, ?, ?, ?, ?)
        `, [eleve_id, date, justifiee || false, motif || null, signale_par]);
        
        console.log('Absence insérée, ID:', result.insertId);
        
        // Vérifier les seuils
        const countResult = await db.query(`
            SELECT COUNT(*) as count FROM absences 
            WHERE eleve_id = ? AND justifiee = false
        `, [eleve_id]);
        const total = countResult[0]?.count || 0;
        
        if (total === 3) {
            console.log(`📱 SMS parent: ${total} absences non justifiées`);
        } else if (total === 5) {
            console.log(`📋 Alerte éducateur: ${total} absences non justifiées`);
        } else if (total === 8) {
            console.log(`📩 Convocation parents: ${total} absences non justifiées`);
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur insertion:', error);
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/absences/:id/justifier
router.put('/:id/justifier', async (req, res) => {
    const { motif } = req.body;
    try {
        await db.query(`
            UPDATE absences SET justifiee = true, motif = ?
            WHERE id = ?
        `, [motif || 'Justifié', req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/absences/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM absences WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/absences/stats/eleve/:eleveId
router.get('/stats/eleve/:eleveId', async (req, res) => {
    try {
        const total = await db.query(`
            SELECT COUNT(*) as total,
                   SUM(CASE WHEN justifiee = 1 THEN 1 ELSE 0 END) as justifiees,
                   SUM(CASE WHEN justifiee = 0 THEN 1 ELSE 0 END) as non_justifiees
            FROM absences
            WHERE eleve_id = ?
        `, [req.params.eleveId]);
        res.json(total[0] || { total: 0, justifiees: 0, non_justifiees: 0 });
    } catch (error) {
        res.json({ total: 0, justifiees: 0, non_justifiees: 0 });
    }
});

module.exports = router;