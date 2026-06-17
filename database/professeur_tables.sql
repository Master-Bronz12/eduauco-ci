USE eduauco_ci;

-- Table des affectations professeurs (matières et classes)
CREATE TABLE IF NOT EXISTS professeur_affectations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professeur_id INT NOT NULL,
    matiere_id INT NOT NULL,
    classe_id INT NOT NULL,
    annee_scolaire VARCHAR(9) NOT NULL,
    FOREIGN KEY (professeur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id),
    FOREIGN KEY (classe_id) REFERENCES classes(id),
    UNIQUE KEY unique_affectation (professeur_id, matiere_id, classe_id, annee_scolaire)
);

-- Table des devoirs
CREATE TABLE IF NOT EXISTS devoirs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professeur_id INT NOT NULL,
    classe_id INT NOT NULL,
    matiere_id INT NOT NULL,
    titre VARCHAR(255) NOT NULL,
    description TEXT,
    date_rendu DATE NOT NULL,
    date_publication DATETIME DEFAULT CURRENT_TIMESTAMP,
    fichier_url VARCHAR(255),
    FOREIGN KEY (professeur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (classe_id) REFERENCES classes(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id)
);

-- Table des messages
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    expediteur_id INT NOT NULL,
    destinataire_id INT NOT NULL,
    sujet VARCHAR(255) NOT NULL,
    contenu TEXT NOT NULL,
    lu BOOLEAN DEFAULT FALSE,
    date_envoi DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (expediteur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (destinataire_id) REFERENCES utilisateurs(id)
);

-- Assigner des matières et classes aux professeurs existants
INSERT IGNORE INTO professeur_affectations (professeur_id, matiere_id, classe_id, annee_scolaire) VALUES 
(12, 1, 5, '2024-2025'),  -- M. Yao - Maths - 4e A
(12, 1, 6, '2024-2025'),  -- M. Yao - Maths - 4e B
(13, 2, 3, '2024-2025'),  -- M. Koné - Français - 5e A
(13, 2, 4, '2024-2025'),  -- M. Koné - Français - 5e B
(14, 3, 1, '2024-2025'),  -- Mme Amée - Anglais - 6e A
(14, 3, 2, '2024-2025');  -- Mme Amée - Anglais - 6e B

SELECT 'Tables professeur créées avec succès' as message;
