USE eduauco_ci;

CREATE TABLE IF NOT EXISTS parent_eleve (
    id INT PRIMARY KEY AUTO_INCREMENT,
    parent_id INT NOT NULL,
    eleve_id INT NOT NULL,
    lien ENUM('pere', 'mere', 'tuteur') DEFAULT 'parent',
    date_liaison DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    UNIQUE KEY unique_parent_eleve (parent_id, eleve_id)
);

-- Ajouter des parents de test
INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, telephone, email, actif) 
VALUES ('parent.kouassi', '\\\/Blxnva4msrD.YqnO/m57a', 'parent', 'KOUASSI', 'Jean', '0606060606', 'jean.kouassi@email.com', 1);

INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, telephone, email, actif) 
VALUES ('parent.bamba', '\\\/Blxnva4msrD.YqnO/m57a', 'parent', 'BAMBA', 'Fatou', '0606060607', 'fatou.bamba@email.com', 1);

-- Lier les parents aux élèves
INSERT IGNORE INTO parent_eleve (parent_id, eleve_id, lien) VALUES 
(15, 2, 'pere'),
(16, 3, 'mere');

SELECT 'Tables parent créées avec succès' as message;
