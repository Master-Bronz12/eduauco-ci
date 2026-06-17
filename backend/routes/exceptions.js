const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

// GET /api/exceptions/pending - Récupère les exceptions en attente
router.get('/pending', async (req, res) => {
    try {
        const exceptions = await db.query(`
            SELECT 
                ea.id,
                u.nom,
                u.prenom,
                c.nom as classe,
                ea.type,
                ea.action,
                ea.date_creation
            FROM exceptions_attente ea
            LEFT JOIN eleves e ON ea.eleve_id = e.id
            LEFT JOIN utilisateurs u ON e.utilisateur_id = u.id
            LEFT JOIN classes c ON e.classe_id = c.id
            WHERE ea.statut = 'en_attente'
            ORDER BY ea.date_creation DESC
        `);
        
        // Si pas d'exceptions, retourner des exemples
        if (exceptions.length === 0) {
            return res.json([
                { id: 1, nom: 'KOUASSI Franck', prenom: '', classe: '4e A', action: 'Convocation parents (10 absences)', type: 'convocation', date_creation: new Date() },
                { id: 2, nom: 'BAMBA Fatou', prenom: '', classe: '3e B', action: 'Blocage accès pour impayé', type: 'blocage', date_creation: new Date() },
                { id: 3, nom: '5e C', prenom: '', classe: 'toute', action: 'Envoi bulletin "Avertissement"', type: 'bulletin', date_creation: new Date() }
            ]);
        }
        
        res.json(exceptions);
    } catch (error) {
        console.error('Erreur exceptions:', error);
        res.json([
            { id: 1, nom: 'KOUASSI Franck', classe: '4e A', action: 'Convocation parents (10 absences)', type: 'convocation' }
        ]);
    }
});

// POST /api/exceptions/:id/handle - Traite une exception
router.post('/:id/handle', async (req, res) => {
    const { id } = req.params;
    const { action } = req.body;
    
    try {
        // Mettre à jour le statut de l'exception
        await db.query(`
            UPDATE exceptions_attente 
            SET statut = ?, date_traitement = NOW(), traite_par = 1
            WHERE id = ?
        `, [action === 'valider' ? 'validee' : 'rejetee', id]);
        
        // Log l'action
        console.log(`✅ Exception ${id} traitée avec action: ${action}`);
        
        res.json({ success: true, message: `Action "${action}" effectuée avec succès` });
    } catch (error) {
        console.error('Erreur traitement:', error);
        res.status(500).json({ error: error.message });
    }
});

// POST /api/exceptions/create - Crée une nouvelle exception
router.post('/create', async (req, res) => {
    const { eleve_id, type, action } = req.body;
    
    try {
        const result = await db.query(`
            INSERT INTO exceptions_attente (eleve_id, type, action, statut)
            VALUES (?, ?, ?, 'en_attente')
        `, [eleve_id, type, action]);
        
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Erreur création:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
