CREATE DATABASE IF NOT EXISTS eduauco_ci;
USE eduauco_ci;

CREATE TABLE utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    login VARCHAR(50) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('directeur','educateur','professeur','parent','caissier','surveillant','eleve') NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    telephone VARCHAR(20) NOT NULL,
    mot_de_passe_temporaire BOOLEAN DEFAULT TRUE,
    actif BOOLEAN DEFAULT TRUE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE niveaux (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(20) NOT NULL UNIQUE,
    ordre INT NOT NULL UNIQUE
);

INSERT INTO niveaux (nom, ordre) VALUES ('6e',1),('5e',2),('4e',3),('3e',4),('2nde',5),('1ère',6),('Tle',7);

CREATE TABLE classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(20) NOT NULL,
    niveau_id INT NOT NULL,
    annee_scolaire VARCHAR(9) NOT NULL,
    FOREIGN KEY (niveau_id) REFERENCES niveaux(id)
);

CREATE TABLE eleves (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT UNIQUE NOT NULL,
    matricule VARCHAR(20) UNIQUE NOT NULL,
    niveau_id INT NOT NULL,
    classe_id INT NOT NULL,
    parent_id INT,
    date_inscription DATE NOT NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (niveau_id) REFERENCES niveaux(id),
    FOREIGN KEY (classe_id) REFERENCES classes(id)
);

CREATE TABLE matieres (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    coefficient INT DEFAULT 1
);

CREATE TABLE notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    matiere_id INT NOT NULL,
    valeur DECIMAL(5,2) NOT NULL,
    trimestre INT NOT NULL,
    annee_scolaire VARCHAR(9) NOT NULL,
    date_saisie DATETIME DEFAULT CURRENT_TIMESTAMP,
    saisie_par INT NOT NULL,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id)
);

CREATE TABLE absences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    date DATE NOT NULL,
    justifiee BOOLEAN DEFAULT FALSE,
    motif VARCHAR(255),
    signale_par INT NOT NULL,
    date_signalement DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id)
);

CREATE TABLE frais_scolaires (
    id INT PRIMARY KEY AUTO_INCREMENT,
    libelle VARCHAR(100) NOT NULL,
    montant INT NOT NULL,
    periode VARCHAR(50)
);

INSERT INTO frais_scolaires (libelle, montant, periode) VALUES 
('Scolarité trimestre 1', 25000, 'T1'),
('Scolarité trimestre 2', 25000, 'T2'),
('Scolarité trimestre 3', 25000, 'T3');

CREATE TABLE paiements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    eleve_id INT NOT NULL,
    frais_id INT NOT NULL,
    montant_paye INT NOT NULL,
    mode_paiement ENUM('especes','mobile_money','cheque') NOT NULL,
    reference_transaction VARCHAR(100),
    date_paiement DATETIME DEFAULT CURRENT_TIMESTAMP,
    encaisse_par INT NOT NULL,
    recu_genere BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (frais_id) REFERENCES frais_scolaires(id)
);

CREATE TABLE regles_automatisation (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(50) NOT NULL,
    seuil INT,
    action VARCHAR(100),
    mode_validation ENUM('full_auto','validation_avant','validation_apres') DEFAULT 'full_auto'
);

INSERT INTO regles_automatisation (type, seuil, action, mode_validation) VALUES
('absence',3,'sms_parent','full_auto'),
('absence',5,'alerte_educateur','full_auto'),
('absence',8,'convocation','validation_avant');

CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT,
    action VARCHAR(100) NOT NULL,
    entite VARCHAR(50) NOT NULL,
    entite_id INT,
    date_action DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, telephone, mot_de_passe_temporaire, actif) 
VALUES ('admin', '\\\', 'directeur', 'ADMIN', 'Système', '00000000', FALSE, TRUE);
