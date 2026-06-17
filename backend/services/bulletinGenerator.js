const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

// Configuration de l'établissement
const CONFIG = {
    ecole: {
        nom: 'Collège Modèle d\'Abidjan',
        adresse: '01 BP 1234 Abidjan 01, Côte d\'Ivoire',
        telephone: '+225 27 22 22 22 22',
        email: 'contact@college-modele.ci',
        site: 'www.college-modele.ci',
        couleur_principale: '#0A2D63',
        couleur_secondaire: '#0F5DFF'
    }
};

// Fonction pour générer le QR Code avec token sécurisé
async function genererQRCode(eleveId, trimestre, matricule) {
    try {
        // Générer un token sécurisé (hash du bulletin)
        const token = Buffer.from(`${eleveId}-${trimestre}-${Date.now()}`).toString('base64');
        // URL de vérification (à remplacer par l'URL réelle en production)
        const baseUrl = process.env.APP_URL || 'http://localhost:3000';
        const url = `${baseUrl}/verification.html?eleve=${eleveId}&trimestre=${trimestre}&token=${encodeURIComponent(token)}`;
        
        const qrBuffer = await QRCode.toBuffer(url, {
            errorCorrectionLevel: 'H',
            width: 120,
            margin: 2,
            color: {
                dark: '#0A2D63',
                light: '#FFFFFF'
            }
        });
        return qrBuffer;
    } catch (error) {
        console.error('Erreur génération QR:', error);
        return null;
    }
}

// Fonction principale de génération de bulletin
async function genererBulletin(eleve, notes, trimestre, res) {
    const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        info: {
            Title: `Bulletin ${eleve.nom} ${eleve.prenom}`,
            Author: 'EDUAUTO CI',
            Subject: 'Bulletin de notes'
        }
    });

    // === EN-TÊTE ===
    const headerY = 50;
    const headerHeight = 90;

    doc.rect(50, headerY, 512, headerHeight)
        .fill(CONFIG.ecole.couleur_principale);

    doc.fillColor('#FFFFFF')
        .fontSize(24)
        .font('Helvetica-Bold')
        .text(CONFIG.ecole.nom, 70, 65, { align: 'center', width: 472 });

    doc.fontSize(14)
        .font('Helvetica')
        .text('BULLETIN DE NOTES - Scolarité 2024-2025', 70, 100, { align: 'center', width: 472 });

    // === INFORMATIONS ÉLÈVE ===
    let y = headerY + headerHeight + 25;

    doc.fillColor(CONFIG.ecole.couleur_principale)
        .fontSize(13)
        .font('Helvetica-Bold')
        .text('INFORMATIONS DE L\'ÉLÈVE', 50, y);

    y += 20;

    doc.rect(50, y, 512, 50)
        .stroke(CONFIG.ecole.couleur_principale)
        .lineWidth(1);

    doc.fillColor('#1A1F36')
        .fontSize(12)
        .font('Helvetica');

    doc.text(`Nom et prénom : ${eleve.nom} ${eleve.prenom}`, 65, y + 8);
    doc.text(`Classe : ${eleve.classe}`, 65, y + 30);
    doc.text(`Matricule : ${eleve.matricule}`, 320, y + 8);
    doc.text(`Trimestre : ${trimestre}`, 320, y + 30);

    y += 60;

    // === TABLEAU DES NOTES ===
    doc.fillColor(CONFIG.ecole.couleur_principale)
        .fontSize(13)
        .font('Helvetica-Bold')
        .text('DÉTAIL DES NOTES', 50, y);

    y += 18;

    const col1 = 65;
    const col2 = 220;
    const col3 = 320;
    const col4 = 410;
    const col5 = 480;

    doc.rect(50, y, 512, 28)
        .fill(CONFIG.ecole.couleur_secondaire);

    doc.fillColor('#FFFFFF')
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Matière', col1, y + 7)
        .text('Moyenne', col2, y + 7)
        .text('Coeff', col3, y + 7)
        .text('Appréciation', col4, y + 7);

    y += 28;

    const matieresDetails = notes || [];
    let moyenneGenerale = 0;
    let totalCoeff = 0;

    matieresDetails.forEach((m, idx) => {
        const bgColor = idx % 2 === 0 ? '#F7F9FC' : '#FFFFFF';
        doc.rect(50, y, 512, 25).fill(bgColor);

        let appreciation = '';
        const note = typeof m.moyenne === 'number' ? m.moyenne : parseFloat(m.moyenne) || 0;
        if (note >= 16) appreciation = 'Excellent';
        else if (note >= 14) appreciation = 'Très bien';
        else if (note >= 12) appreciation = 'Bien';
        else if (note >= 10) appreciation = 'Assez bien';
        else appreciation = 'Insuffisant';

        const color = note >= 10 ? '#22C55E' : '#EF4444';

        doc.fillColor('#1A1F36')
            .fontSize(11)
            .font('Helvetica')
            .text(m.matiere, col1, y + 5)
            .fillColor(color)
            .text((typeof m.moyenne === 'number' ? m.moyenne.toFixed(2) : m.moyenne) + '/20', col2, y + 5)
            .fillColor('#1A1F36')
            .text(m.coefficient, col3, y + 5)
            .text(appreciation, col4, y + 5);

        moyenneGenerale += note * m.coefficient;
        totalCoeff += m.coefficient;
        y += 25;
    });

    y += 12;

    // === MOYENNE GÉNÉRALE ===
    moyenneGenerale = totalCoeff > 0 ? (moyenneGenerale / totalCoeff) : 0;

    doc.rect(50, y, 512, 32)
        .fill(CONFIG.ecole.couleur_principale);

    doc.fillColor('#FFFFFF')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(`MOYENNE GÉNÉRALE : ${moyenneGenerale.toFixed(2)} / 20`, 180, y + 7, { align: 'center', width: 252 });

    y += 40;

    // === APPRÉCIATION ===
    let appreciationFinale = '';
    if (moyenneGenerale >= 16) appreciationFinale = 'Excellent trimestre, à féliciter ! Continuez vos efforts.';
    else if (moyenneGenerale >= 14) appreciationFinale = 'Très bon trimestre, bravo ! Maintenez ce niveau.';
    else if (moyenneGenerale >= 12) appreciationFinale = 'Bon trimestre, à maintenir. Vous êtes sur la bonne voie.';
    else if (moyenneGenerale >= 10) appreciationFinale = 'Trimestre satisfaisant. Des efforts sont encore nécessaires.';
    else appreciationFinale = 'Trimestre à améliorer. Un travail plus régulier est indispensable.';

    doc.fillColor('#1A1F36')
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('APPRÉCIATION DU CONSEIL DE CLASSE :', 50, y);

    y += 20;
    doc.font('Helvetica')
        .fontSize(11)
        .text(appreciationFinale, 50, y, { width: 450 });

    y += 40;

    // === PIED DE PAGE ===
    // Ligne de séparation
    doc.moveTo(50, y)
        .lineTo(562, y)
        .strokeColor(CONFIG.ecole.couleur_principale)
        .lineWidth(1)
        .stroke();

    y += 15;

    // QR Code (à droite) - Version avec données réelles
    try {
        const qrBuffer = await genererQRCode(eleve.id, trimestre, eleve.matricule);
        if (qrBuffer) {
            doc.image(qrBuffer, 490, y, { width: 70, height: 70 });
        }
    } catch (error) {
        console.error('Erreur QR:', error);
    }

    // Texte du QR Code
    doc.fillColor('#6B7280')
        .fontSize(7)
        .font('Helvetica')
        .text('Scannez pour vérifier', 480, y + 75, { width: 90, align: 'center' });
    doc.text('l\'authenticité', 480, y + 88, { width: 90, align: 'center' });

    // Informations pied de page (à gauche)
    doc.fillColor('#6B7280')
        .fontSize(9)
        .font('Helvetica')
        .text(CONFIG.ecole.nom, 50, y + 5);
    doc.text(CONFIG.ecole.adresse, 50, y + 20);
    doc.text(`Tél: ${CONFIG.ecole.telephone} | Email: ${CONFIG.ecole.email}`, 50, y + 35);
    doc.text(CONFIG.ecole.site, 50, y + 50);

    // Date de génération
    const date = new Date();
    doc.fontSize(8)
        .font('Helvetica')
        .fillColor('#6B7280')
        .text(`Document généré le ${date.toLocaleDateString('fr-FR')} à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`, 50, y + 68);

    // Numéro de document
    const docNumber = `${eleve.matricule}-${trimestre}-${Date.now().toString().slice(-6)}`;
    doc.text(`N° de document: ${docNumber}`, 50, y + 80);

    doc.end();
    doc.pipe(res);
}

module.exports = { genererBulletin, CONFIG };