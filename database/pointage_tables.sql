USE eduauco_ci;

-- Table des pointages (entrées/sorties)
CREATE TABLE IF NOT EXISTS pointages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    date DATE NOT NULL,
    heure_arrivee TIME,
    heure_depart TIME,
    retard BOOLEAN DEFAULT FALSE,
    justifie BOOLEAN DEFAULT FALSE,
    motif VARCHAR(255),
    signale_par INT NOT NULL,
    date_signalement DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (signale_par) REFERENCES utilisateurs(id),
    UNIQUE KEY unique_pointage_jour (eleve_id, date)
);

-- Table des justificatifs
CREATE TABLE IF NOT EXISTS justificatifs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    absence_id INT,
    pointage_id INT,
    document_url VARCHAR(255),
    motif VARCHAR(255) NOT NULL,
    valide BOOLEAN DEFAULT FALSE,
    valide_par INT,
    date_soumission DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_validation DATETIME,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (absence_id) REFERENCES absences(id),
    FOREIGN KEY (pointage_id) REFERENCES pointages(id),
    FOREIGN KEY (valide_par) REFERENCES utilisateurs(id)
);

SELECT 'Tables de pointage créées avec succès' as message;
