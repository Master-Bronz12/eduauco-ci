USE eduauco_ci;

CREATE TABLE IF NOT EXISTS educateur_niveaux (
    id INT PRIMARY KEY AUTO_INCREMENT,
    educateur_id INT NOT NULL,
    niveau_id INT NOT NULL,
    annee_scolaire VARCHAR(9) NOT NULL,
    FOREIGN KEY (educateur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (niveau_id) REFERENCES niveaux(id),
    UNIQUE KEY unique_educateur_niveau (educateur_id, niveau_id, annee_scolaire)
);

-- Assigner un éducateur de test (ID 2) aux niveaux 6e, 5e, 4e
INSERT IGNORE INTO educateur_niveaux (educateur_id, niveau_id, annee_scolaire) VALUES 
(2, 1, '2024-2025'),
(2, 2, '2024-2025'),
(2, 3, '2024-2025');

SELECT 'Table educateur_niveaux créée avec succès' as message;
