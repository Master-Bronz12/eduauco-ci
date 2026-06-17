const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db/mysql_connection');

const router = express.Router();

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token manquant' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide' });
    }
};

router.post('/login', [
    body('login').notEmpty(),
    body('mot_de_passe').notEmpty()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { login, mot_de_passe } = req.body;
    const ip = req.ip;

    try {
        const tentatives = await db.query(
            'SELECT COUNT(*) as count FROM tentatives_connexion WHERE login = ? AND succes = false AND date_tentative > DATE_SUB(NOW(), INTERVAL 15 MINUTE)',
            [login]
        );
        
        if (tentatives[0]?.count >= 3) {
            return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
        }
        
        const users = await db.query(
            'SELECT * FROM utilisateurs WHERE login = ? AND actif = true',
            [login]
        );
        
        if (users.length === 0) {
            await db.query(
                'INSERT INTO tentatives_connexion (login, ip_address, succes) VALUES (?, ?, ?)',
                [login, ip, false]
            );
            return res.status(401).json({ error: 'Login ou mot de passe incorrect' });
        }
        
        const user = users[0];
        const validPassword = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
        
        if (!validPassword) {
            await db.query(
                'INSERT INTO tentatives_connexion (login, ip_address, succes) VALUES (?, ?, ?)',
                [login, ip, false]
            );
            return res.status(401).json({ error: 'Login ou mot de passe incorrect' });
        }
        
        await db.query(
            'INSERT INTO tentatives_connexion (login, ip_address, succes) VALUES (?, ?, ?)',
            [login, ip, true]
        );
        
        await db.query(
            'UPDATE utilisateurs SET date_derniere_connexion = NOW() WHERE id = ?',
            [user.id]
        );
        
        const token = jwt.sign(
            { id: user.id, login: user.login, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        const { mot_de_passe: _, ...userWithoutPassword } = user;
        res.json({ success: true, token, user: userWithoutPassword });
    } catch (error) {
        console.error('Erreur login:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/me', verifyToken, async (req, res) => {
    try {
        const users = await db.query(
            'SELECT id, login, role, nom, prenom, email, telephone FROM utilisateurs WHERE id = ? AND actif = true',
            [req.user.id]
        );
        if (users.length === 0) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }
        res.json(users[0]);
    } catch (error) {
        console.error('Erreur /me:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
