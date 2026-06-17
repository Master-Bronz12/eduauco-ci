const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const matieres = await db.query('SELECT * FROM matieres ORDER BY nom');
        res.json(matieres);
    } catch (error) {
        res.json([]);
    }
});

module.exports = router;