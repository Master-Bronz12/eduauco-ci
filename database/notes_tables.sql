USE eduauco_ci;

-- Types d'évaluation
CREATE TABLE IF NOT EXISTS types_evaluation (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(50) NOT NULL,
    ponderation INT DEFAULT 1,
    trimestre INT NOT NULL
);

INSERT IGNORE INTO types_evaluation (nom, ponderation, trimestre) VALUES 
('Devoir 1', 1, 1),
('Devoir 2', 1, 1),
('Composition', 2, 1),
('Devoir 1', 1, 2),
('Devoir 2', 1, 2),
('Composition', 2, 2),
('Devoir 1', 1, 3),
('Devoir 2', 1, 3),
('Composition', 2, 3);

-- Table des notes
CREATE TABLE IF NOT EXISTS notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    matiere_id INT NOT NULL,
    type_evaluation_id INT NOT NULL,
    valeur DECIMAL(5,2) NOT NULL,
    date_saisie DATETIME DEFAULT CURRENT_TIMESTAMP,
    saisie_par INT NOT NULL,
    valide BOOLEAN DEFAULT FALSE,
    date_validation DATETIME,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id),
    FOREIGN KEY (type_evaluation_id) REFERENCES types_evaluation(id),
    FOREIGN KEY (saisie_par) REFERENCES utilisateurs(id)
);

-- Table des bulletins
CREATE TABLE IF NOT EXISTS bulletins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    trimestre INT NOT NULL,
    annee_scolaire VARCHAR(9) NOT NULL,
    moyenne_generale DECIMAL(5,2),
    rang_classe INT,
    appreciation TEXT,
    pdf_url VARCHAR(255),
    date_generation DATETIME DEFAULT CURRENT_TIMESTAMP,
    envoye_parent BOOLEAN DEFAULT FALSE,
    date_envoi DATETIME,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id)
);

-- Insérer quelques matières si besoin
INSERT IGNORE INTO matieres (nom, coefficient) VALUES 
('Mathématiques', 4),
('Français', 4),
('Anglais', 3),
('Histoire-Géographie', 2),
('SVT', 2),
('Physique-Chimie', 3),
('EPS', 1);

SELECT 'Tables notes créées avec succès' as message;
