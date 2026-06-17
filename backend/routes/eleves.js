const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const eleves = await db.query(`
            SELECT e.id, e.matricule, u.nom, u.prenom, u.email, u.telephone, c.nom as classe
            FROM eleves e
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            ORDER BY u.nom
        `);
        res.json(eleves);
    } catch (error) {
        console.error('Erreur eleves:', error);
        res.json([]);
    }
});

router.post('/', async (req, res) => {
    const { nom, prenom, email, telephone, classe_id } = req.body;
    try {
        const login = `${prenom.toLowerCase()}.${nom.toLowerCase()}`;
        const [userResult] = await db.query(
            `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email, telephone, actif)
             VALUES (?, ?, 'eleve', ?, ?, ?, ?, 1)`,
            [login, 'temp123', nom, prenom, email, telephone]
        );
        await db.query(
            `INSERT INTO eleves (utilisateur_id, matricule, niveau_id, classe_id, date_inscription)
             VALUES (?, CONCAT('CI', YEAR(NOW()), LPAD(?, 5, '0')), 
                    (SELECT niveau_id FROM classes WHERE id = ?), ?, CURDATE())`,
            [userResult.insertId, userResult.insertId, classe_id, classe_id]
        );
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur creation eleve:', error);
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const [eleve] = await db.query('SELECT utilisateur_id FROM eleves WHERE id = ?', [req.params.id]);
        if (eleve[0]) {
            await db.query('DELETE FROM utilisateurs WHERE id = ?', [eleve[0].utilisateur_id]);
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
