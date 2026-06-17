const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const classes = await db.query(`
            SELECT c.*, n.nom as niveau_nom, COUNT(e.id) as nb_eleves
            FROM classes c
            JOIN niveaux n ON c.niveau_id = n.id
            LEFT JOIN eleves e ON c.id = e.classe_id
            GROUP BY c.id
            ORDER BY n.ordre, c.nom
        `);
        res.json(classes);
    } catch (error) {
        console.error('Erreur classes:', error);
        res.json([]);
    }
});

router.get('/:id/eleves', async (req, res) => {
    try {
        const eleves = await db.query(`
            SELECT u.id, u.nom, u.prenom, u.email, u.telephone
            FROM eleves e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            WHERE e.classe_id = ?
        `, [req.params.id]);
        res.json(eleves);
    } catch (error) {
        res.json([]);
    }
});

module.exports = router;
