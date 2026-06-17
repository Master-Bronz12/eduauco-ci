USE eduauco_ci;

CREATE TABLE IF NOT EXISTS exceptions_attente (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT,
    type VARCHAR(50) NOT NULL,
    action TEXT NOT NULL,
    statut ENUM('en_attente', 'validee', 'rejetee', 'reportee') DEFAULT 'en_attente',
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_traitement DATETIME,
    traite_par INT,
    motif_rejet TEXT,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id) ON DELETE SET NULL,
    FOREIGN KEY (traite_par) REFERENCES utilisateurs(id)
);

-- Insertion d'exemples
INSERT IGNORE INTO exceptions_attente (eleve_id, type, action) VALUES 
(2, 'convocation', 'Convocation parents (10 absences)');
