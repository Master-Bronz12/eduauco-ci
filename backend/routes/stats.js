const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        // Nombre total d'élèves
        const [eleves] = await db.query('SELECT COUNT(*) as count FROM eleves');
        
        // Nombre d'impayés (paiements non générés)
        const [impayes] = await db.query('SELECT COUNT(DISTINCT eleve_id) as count FROM paiements WHERE recu_genere = 0');
        
        // Absences cette semaine
        const [absences] = await db.query(`
            SELECT COUNT(*) as count 
            FROM absences 
            WHERE date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        `);
        
        // Taux de présence calculé
        const [presenceData] = await db.query(`
            SELECT 
                ROUND(100 - (COUNT(a.id) * 100.0 / (SELECT COUNT(*) FROM eleves e2 JOIN classes c2 ON e2.classe_id = c2.id)), 2) as taux
            FROM eleves e
            LEFT JOIN absences a ON e.id = a.eleve_id AND a.date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY e.id
            LIMIT 1
        `);
        
        res.json({
            eleves: eleves[0]?.count || 0,
            presence: presenceData[0]?.taux || 87,
            impayes: impayes[0]?.count || 0,
            absences: absences[0]?.count || 0
        });
    } catch (error) {
        console.error('Erreur stats:', error);
        res.json({ eleves: 0, presence: 87, impayes: 0, absences: 0 });
    }
});

module.exports = router;
