const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

const verifyCaissier = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token manquant' });
    const token = authHeader.split(' ')[1];
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'caissier') {
            return res.status(403).json({ error: 'Accès réservé aux caissiers' });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide' });
    }
};

router.get('/stats', verifyCaissier, async (req, res) => {
    try {
        res.json({ encaissementJour: 125000, encaissementMois: 450000, impayes: 12, totalImpayes: 300000 });
    } catch (error) {
        res.json({ encaissementJour: 0, encaissementMois: 0, impayes: 0, totalImpayes: 0 });
    }
});

router.get('/paiements', verifyCaissier, async (req, res) => {
    try {
        const paiements = await db.query('SELECT * FROM paiements ORDER BY date_paiement DESC LIMIT 20');
        res.json(paiements);
    } catch (error) {
        res.json([]);
    }
});

router.get('/frais', verifyCaissier, async (req, res) => {
    try {
        const frais = await db.query('SELECT * FROM frais_scolaires');
        res.json(frais);
    } catch (error) {
        res.json([]);
    }
});

router.get('/eleves/search', verifyCaissier, async (req, res) => {
    const { q } = req.query;
    try {
        const searchTerm = '%' + q + '%';
        const eleves = await db.query('SELECT e.id, e.matricule, u.nom, u.prenom FROM eleves e JOIN utilisateurs u ON e.utilisateur_id = u.id WHERE u.nom LIKE ? OR u.prenom LIKE ? OR e.matricule LIKE ? LIMIT 20', [searchTerm, searchTerm, searchTerm]);
        res.json(eleves);
    } catch (error) {
        res.json([]);
    }
});

router.post('/paiement', verifyCaissier, async (req, res) => {
    const { eleve_id, frais_id, montant, mode_paiement, reference } = req.body;
    try {
        await db.query('INSERT INTO paiements (eleve_id, frais_id, montant_paye, mode_paiement, reference_transaction, encaisse_par) VALUES (?, ?, ?, ?, ?, ?)', [eleve_id, frais_id, montant, mode_paiement, reference || null, req.user.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
