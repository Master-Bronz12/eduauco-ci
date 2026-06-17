\# 📚 EDUAUTO CI



\*\*Système de gestion scolaire automatisé pour les collèges en Côte d'Ivoire\*\*



!\[Version](https://img.shields.io/badge/version-1.0.0-blue)

!\[License](https://img.shields.io/badge/license-MIT-green)

!\[Node](https://img.shields.io/badge/node-24.15.0-green)

!\[React](https://img.shields.io/badge/react-18.2.0-blue)



\---



\## 📌 À propos du projet



\*\*EDUAUTO CI\*\* est une plateforme SaaS de gestion scolaire conçue spécifiquement pour les collèges en Côte d'Ivoire. Elle digitalise et automatise les tâches administratives et pédagogiques pour permettre aux établissements de gagner en efficacité.



\### 🎯 Problèmes résolus



\- ❌ Saisie manuelle des notes → ✅ Interface digitale avec calcul automatique

\- ❌ Absences non suivies → ✅ Signalement en 1 clic + alertes SMS

\- ❌ Parents non informés → ✅ Dashboard parent avec notifications

\- ❌ Impayés difficiles à tracer → ✅ Dashboard caissier + relances auto

\- ❌ Pas de visibilité direction → ✅ Dashboard directeur avec graphiques



\---



\## 🏗️ Architecture



\### Stack technique



| Couche | Technologie |

|--------|-------------|

| \*\*Frontend\*\* | React 18, Tailwind CSS, Recharts, FontAwesome |

| \*\*Backend\*\* | Node.js, Express.js, JWT, Bcrypt |

| \*\*Base de données\*\* | MySQL / MariaDB |

| \*\*Authentification\*\* | JSON Web Tokens (JWT) |

| \*\*Graphiques\*\* | Recharts |

| \*\*PDF\*\* | PDFKit, QRCode |



\### Structure du projet

eduauco-ci/

├── backend/

│ ├── routes/ # API Routes (16 routes)

│ ├── services/ # Services (bulletin, QR Code)

│ ├── db/ # Connexion MySQL

│ └── server.js # Point d'entrée

├── frontend/

│ ├── src/

│ │ ├── Dashboard.jsx # Directeur

│ │ ├── DashboardEducateur.jsx # Éducateur

│ │ ├── DashboardProfesseur.jsx # Professeur

│ │ ├── DashboardParent.jsx # Parent (mobile)

│ │ ├── DashboardEleve.jsx # Élève (mobile)

│ │ ├── DashboardCaissier.jsx # Caissier

│ │ └── NotesModule.jsx # Saisie des notes

│ └── package.json

└── database/

└── \*.sql # Scripts SQL





\---



\## 👥 Rôles et fonctionnalités



| Rôle | Fonctionnalités |

|------|-----------------|

| \*\*Directeur\*\* | Vue globale, statistiques, validation exceptions, gestion utilisateurs |

| \*\*Éducateur\*\* | Suivi par niveau, communication parents |

| \*\*Professeur\*\* | Saisie notes, signalement absences, devoirs |

| \*\*Parent\*\* | Suivi enfant, paiements, communication (version mobile) |

| \*\*Élève\*\* | Consultation notes, devoirs, emploi du temps (version mobile) |

| \*\*Caissier\*\* | Encaissements, suivi impayés, reçus |



\---



## 🚀 Installation

### Prérequis

- Node.js (v24+)
- MySQL / MariaDB (XAMPP recommandé)
- NPM ou Yarn

### 1. Cloner le projet

```bash
git clone https://github.com/votre-compte/eduauco-ci.git
cd eduauco-ci