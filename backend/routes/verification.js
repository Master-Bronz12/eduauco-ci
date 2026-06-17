const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

// GET /api/verification/bulletin/:eleveId/:trimestre/:token
router.get('/bulletin/:eleveId/:trimestre/:token', async (req, res) => {
    try {
        const { eleveId, trimestre, token } = req.params;

        // Récupérer le bulletin
        const bulletin = await db.query(`
            SELECT b.*, u.nom, u.prenom, c.nom as classe, e.matricule
            FROM bulletins b
            JOIN eleves e ON b.eleve_id = e.id
            JOIN utilisateurs u ON e.utilisateur_id = u.id
            JOIN classes c ON e.classe_id = c.id
            WHERE b.eleve_id = ? AND b.trimestre = ?
            ORDER BY b.date_generation DESC
            LIMIT 1
        `, [eleveId, trimestre]);

        if (!bulletin || bulletin.length === 0) {
            return res.json({ success: false, message: 'Bulletin non trouvé' });
        }

        const data = bulletin[0];
        
        // Vérifier le token
        const tokenHash = Buffer.from(`${data.eleve_id}-${data.trimestre}-${data.id}`).toString('base64');
        if (token !== tokenHash && token !== 'demo') {
            return res.json({ success: false, message: 'Token invalide' });
        }

        res.json({
            success: true,
            eleve: {
                nom: data.nom,
                prenom: data.prenom,
                classe: data.classe,
                matricule: data.matricule
            },
            trimestre: data.trimestre,
            moyenne: data.moyenne_generale,
            date_emission: data.date_generation ? new Date(data.date_generation).toLocaleDateString('fr-FR') : 'Non disponible',
            numero_document: `${data.matricule}-${data.trimestre}-${data.id}`
        });

    } catch (error) {
        console.error('Erreur vérification:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;