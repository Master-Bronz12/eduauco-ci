const express = require('express');
const db = require('../db/mysql_connection');
const router = express.Router();

// GET /api/audit/recent - Récupère les dernières activités
router.get('/recent', async (req, res) => {
    try {
        // Récupérer les 10 dernières actions depuis la table audit_logs
        const activities = await db.query(`
            SELECT 
                al.action,
                al.entite,
                al.date_action,
                u.nom,
                u.prenom
            FROM audit_logs al
            LEFT JOIN utilisateurs u ON al.utilisateur_id = u.id
            ORDER BY al.date_action DESC
            LIMIT 10
        `);
        
        // Formater les données pour le frontend
        const formattedActivities = activities.map(act => ({
            time: new Date(act.date_action).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
            action: `${act.action} ${act.entite} par ${act.nom || 'Système'} ${act.prenom || ''}`,
            icon: getIconForAction(act.action),
            color: getColorForAction(act.action)
        }));
        
        if (formattedActivities.length === 0) {
            // Données de démo si la table est vide
            return res.json([
                { time: '14:30', action: 'Notes 3e A validées par M. Yao', icon: 'faFilePen', color: 'blue' },
                { time: '13:15', action: 'Paiement Mobile Money (Famille Diallo)', icon: 'faWallet', color: 'green' },
                { time: '11:00', action: 'Exception absence créée pour Koffi Amoin', icon: 'faClock', color: 'orange' },
                { time: '09:45', action: 'Bulletin envoyé à 28 parents (2nde B)', icon: 'faEnvelope', color: 'blue' },
                { time: '08:30', action: 'Nouvel élève inscrit: TRAORÉ Adama (6e A)', icon: 'faUser', color: 'green' }
            ]);
        }
        
        res.json(formattedActivities);
    } catch (error) {
        console.error('Erreur audit:', error);
        res.json([
            { time: '14:30', action: 'Notes 3e A validées par M. Yao', icon: 'faFilePen', color: 'blue' },
            { time: '13:15', action: 'Paiement Mobile Money (Famille Diallo)', icon: 'faWallet', color: 'green' },
            { time: '11:00', action: 'Exception absence créée pour Koffi Amoin', icon: 'faClock', color: 'orange' }
        ]);
    }
});

// Fonction utilitaire pour l'icône
function getIconForAction(action) {
    if (action.includes('note')) return 'faFilePen';
    if (action.includes('paiement')) return 'faWallet';
    if (action.includes('absence')) return 'faClock';
    if (action.includes('bulletin')) return 'faEnvelope';
    if (action.includes('inscription')) return 'faUser';
    return 'faClock';
}

// Fonction utilitaire pour la couleur
function getColorForAction(action) {
    if (action.includes('note')) return 'blue';
    if (action.includes('paiement')) return 'green';
    if (action.includes('absence')) return 'orange';
    if (action.includes('bulletin')) return 'blue';
    if (action.includes('inscription')) return 'green';
    return 'gray';
}

module.exports = router;