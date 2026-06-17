const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

// GET /api/pointage/aujourdhui - Pointage du jour
router.get('/aujourdhui', async (req, res) => {
    try {
        const pointages = await db.query(
            SELECT p.*, u.nom, u.prenom, c.nom as classe
            FROM pointages p
            JOIN eleves e ON p.eleve_id = e.id
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            WHERE p.date = CURDATE()
            ORDER BY p.retard DESC, p.heure_arrivee
        );
        res.json(pointages);
    } catch (error) {
        res.json([]);
    }
});

// POST /api/pointage/entree - Enregistrer entrée
router.post('/entree', async (req, res) => {
    const { eleve_id, heure, retard, motif } = req.body;
    try {
        const [existing] = await db.query(
            'SELECT id FROM pointages WHERE eleve_id = ? AND date = CURDATE()',
            [eleve_id]
        );
        
        if (existing.length > 0) {
            await db.query(
                'UPDATE pointages SET heure_arrivee = ?, retard = ?, motif = ? WHERE id = ?',
                [heure, retard || false, motif || null, existing[0].id]
            );
        } else {
            await db.query(
                'INSERT INTO pointages (eleve_id, date, heure_arrivee, retard, motif, signale_par) VALUES (?, CURDATE(), ?, ?, ?, ?)',
                [eleve_id, heure, retard || false, motif || null, req.user.id]
            );
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/pointage/sortie - Enregistrer sortie
router.post('/sortie', async (req, res) => {
    const { eleve_id, heure } = req.body;
    try {
        await db.query(
            'UPDATE pointages SET heure_depart = ? WHERE eleve_id = ? AND date = CURDATE()',
            [heure, eleve_id]
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/pointage/retards - Liste des retards du jour
router.get('/retards', async (req, res) => {
    try {
        const retards = await db.query(
            SELECT p.*, u.nom, u.prenom, c.nom as classe
            FROM pointages p
            JOIN eleves e ON p.eleve_id = e.id
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            WHERE p.date = CURDATE() AND p.retard = true
            ORDER BY p.heure_arrivee
        );
        res.json(retards);
    } catch (error) {
        res.json([]);
    }
});

module.exports = router;
