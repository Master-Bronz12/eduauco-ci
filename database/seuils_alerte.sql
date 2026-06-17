USE eduauco_ci;

-- Table des seuils d'alerte (configurable par le directeur)
CREATE TABLE IF NOT EXISTS seuils_alerte (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(50) NOT NULL, -- 'absence', 'retard', 'note'
    seuil_min INT NOT NULL,
    seuil_max INT,
    action VARCHAR(100) NOT NULL, -- 'sms_parent', 'alerte_educateur', 'convocation'
    active BOOLEAN DEFAULT TRUE,
    description TEXT
);

INSERT IGNORE INTO seuils_alerte (type, seuil_min, seuil_max, action, description) VALUES
('absence', 3, 4, 'sms_parent', 'Alerte SMS au parent'),
('absence', 5, 7, 'alerte_educateur', 'Alerte à l\'éducateur'),
('absence', 8, NULL, 'convocation', 'Convocation des parents');

SELECT 'Tables mises à jour avec succès' as message;
