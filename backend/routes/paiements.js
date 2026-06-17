const express = require('express');
const db = require('../db/mysql_connection');

const router = express.Router();

router.get('/eleve/:eleveId', async (req, res) => {
    try {
        const paiements = await db.query(`
            SELECT p.*, f.libelle
            FROM paiements p
            JOIN frais_scolaires f ON p.frais_id = f.id
            WHERE p.eleve_id = ?
        `, [req.params.eleveId]);
        res.json(paiements);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lors de la récupération' });
    }
});

router.post('/', async (req, res) => {
    const { eleve_id, frais_id, montant_paye, mode_paiement, reference_transaction } = req.body;
    try {
        const result = await db.query(
            `INSERT INTO paiements (eleve_id, frais_id, montant_paye, mode_paiement, reference_transaction, encaisse_par)
             VALUES (?, ?, ?, ?, ?, 1)`,
            [eleve_id, frais_id, montant_paye, mode_paiement, reference_transaction || null]
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: 'Erreur lors de l\'enregistrement' });
    }
});

module.exports = router;
