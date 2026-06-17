const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const profs = await db.query(`
            SELECT u.id, u.nom, u.prenom, u.email, u.telephone, p.specialite
            FROM utilisateurs u
            JOIN professeurs p ON u.id = p.utilisateur_id
            WHERE u.role = 'professeur'
            ORDER BY u.nom
        `);
        res.json(profs);
    } catch (error) {
        console.error('Erreur professeurs:', error);
        res.json([]);
    }
});

router.post('/', async (req, res) => {
    const { nom, prenom, email, telephone, specialite } = req.body;
    try {
        const login = `${prenom.toLowerCase()}.${nom.toLowerCase()}`;
        const [userResult] = await db.query(
            `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email, telephone, actif)
             VALUES (?, ?, 'professeur', ?, ?, ?, ?, 1)`,
            [login, 'temp123', nom, prenom, email, telephone]
        );
        await db.query(
            `INSERT INTO professeurs (utilisateur_id, specialite) VALUES (?, ?)`,
            [userResult.insertId, specialite]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur creation professeur:', error);
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [prof] = await db.query('SELECT utilisateur_id FROM professeurs WHERE id = ?', [req.params.id]);
        if (prof[0]) {
            await db.query('DELETE FROM utilisateurs WHERE id = ?', [prof[0].utilisateur_id]);
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
