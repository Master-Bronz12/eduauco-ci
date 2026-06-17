const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

const verifyProfesseur = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token manquant' });
    const token = authHeader.split(' ')[1];
    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'professeur') {
            return res.status(403).json({ error: 'Accès réservé aux professeurs' });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide' });
    }
};

router.get('/stats', verifyProfesseur, async (req, res) => {
    res.json({ classes: 2, eleves: 45 });
});

router.get('/classes', verifyProfesseur, async (req, res) => {
    try {
        const classes = await db.query('SELECT * FROM classes LIMIT 5');
        res.json(classes);
    } catch (error) {
        res.json([]);
    }
});

router.get('/matieres', verifyProfesseur, async (req, res) => {
    try {
        const matieres = await db.query('SELECT * FROM matieres');
        res.json(matieres);
    } catch (error) {
        res.json([]);
    }
});

router.get('/eleves/:classeId', verifyProfesseur, async (req, res) => {
    try {
        const eleves = await db.query('SELECT e.id, u.nom, u.prenom FROM eleves e JOIN utilisateurs u ON e.utilisateur_id = u.id WHERE e.classe_id = ?', [req.params.classeId]);
        res.json(eleves);
    } catch (error) {
        res.json([]);
    }
});

module.exports = router;