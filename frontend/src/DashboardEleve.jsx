import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBell, faUserCircle, faExclamationTriangle, faClock, 
  faCalendarAlt, faBookOpen, faComments, faUser, faHome,
  faChartLine, faSpinner, faEye, faArrowRight, faCheckCircle,
  faChalkboard, faFileAlt, faDownload
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function DashboardEleve({ user, onLogout, token }) {
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [showAllDevoirs, setShowAllDevoirs] = useState(false);
  
  const [eleve, setEleve] = useState({
    nom: 'Franck',
    prenom: 'Kouassi',
    classe: '4e A',
    moyenne: 11.2,
    rang: 24,
    totalEleves: 32
  });
  
  const [notes, setNotes] = useState([
    { matiere: 'Mathématiques', note: 12.5, coefficient: 4, appreciation: 'En progrès' },
    { matiere: 'Français', note: 11.0, coefficient: 4, appreciation: 'Correct' },
    { matiere: 'Anglais', note: 14.0, coefficient: 3, appreciation: 'Très bien' },
    { matiere: 'Histoire-Géo', note: 10.5, coefficient: 2, appreciation: 'Peut mieux faire' },
    { matiere: 'SVT', note: 13.0, coefficient: 2, appreciation: 'Bien' },
    { matiere: 'Physique-Chimie', note: 9.5, coefficient: 3, appreciation: 'À renforcer' }
  ]);
  
  const [absences, setAbsences] = useState([
    { date: '2025-05-10', justifiee: false, motif: 'Maladie', heures: 2 },
    { date: '2025-05-05', justifiee: true, motif: 'Rendez-vous', heures: 4 }
  ]);
  
  const [devoirs, setDevoirs] = useState([
    { id: 1, matiere: 'Mathématiques', description: 'Exercices page 45', date: '15/05/2025', priorite: 'haute' },
    { id: 2, matiere: 'Français', description: 'Rédaction sur les vacances', date: '18/05/2025', priorite: 'moyenne' },
    { id: 3, matiere: 'Anglais', description: 'Apprendre les verbes irréguliers', date: '20/05/2025', priorite: 'basse' },
    { id: 4, matiere: 'Histoire', description: 'Préparer exposé', date: '22/05/2025', priorite: 'moyenne' }
  ]);
  
  const [emploiDuTemps, setEmploiDuTemps] = useState([
    { jour: 'Lundi', cours: [{ heure: '08h00', matiere: 'Mathématiques', salle: '101' }, { heure: '10h00', matiere: 'Français', salle: '102' }, { heure: '14h00', matiere: 'EPS', salle: 'Gymnase' }] },
    { jour: 'Mardi', cours: [{ heure: '08h00', matiere: 'Anglais', salle: '103' }, { heure: '10h00', matiere: 'Histoire-Géo', salle: '104' }] },
    { jour: 'Mercredi', cours: [{ heure: '08h00', matiere: 'SVT', salle: '105' }, { heure: '10h00', matiere: 'Physique-Chimie', salle: '106' }] },
    { jour: 'Jeudi', cours: [{ heure: '08h00', matiere: 'Mathématiques', salle: '101' }, { heure: '10h00', matiere: 'Anglais', salle: '103' }] },
    { jour: 'Vendredi', cours: [{ heure: '08h00', matiere: 'Français', salle: '102' }, { heure: '10h00', matiere: 'Histoire-Géo', salle: '104' }] }
  ]);

  useEffect(() => {
    fetchEleveData();
  }, []);

  const fetchEleveData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      // À implémenter : récupérer les vraies données depuis l'API
    } catch (error) {
      console.error('Erreur chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = () => {
    const date = new Date();
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleVoirDetail = (type, id) => {
    alert(`🔜 Détails du ${type} (ID: ${id})`);
  };

  const getNoteColor = (note) => {
    if (note >= 16) return 'text-green-600';
    if (note >= 12) return 'text-blue-600';
    if (note >= 10) return 'text-yellow-600';
    return 'text-red-500';
  };

  const getPrioriteColor = (priorite) => {
    switch(priorite) {
      case 'haute': return 'bg-red-100 text-red-600';
      case 'moyenne': return 'bg-orange-100 text-orange-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
      <FontAwesomeIcon icon={faSpinner} className="text-4xl text-blue-500 animate-spin" />
    </div>
  );

  const renderHome = () => (
    <>
      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xl font-bold">{eleve.prenom[0]}{eleve.nom[0]}</span>
          </div>
          <div>
            <p className="font-bold text-gray-800 text-lg">{eleve.prenom} {eleve.nom}</p>
            <p className="text-xs text-gray-400">Classe: {eleve.classe}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mx-4 mb-4">
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-xs text-gray-400">Moyenne Générale</p>
          <p className="text-3xl font-bold text-blue-600">{eleve.moyenne}</p>
          <p className="text-xs text-gray-400">/20</p>
          <div className="mt-2 flex items-center gap-1">
            <FontAwesomeIcon icon={faChartLine} className="text-green-500 text-xs" />
            <span className="text-green-600 text-xs">+0.5</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-xs text-gray-400">Rang</p>
          <p className="text-3xl font-bold text-blue-600">{eleve.rang}<span className="text-sm text-gray-400">/{eleve.totalEleves}</span></p>
          <p className="text-xs text-gray-400 mt-2">dans la classe</p>
        </div>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-3">
          <p className="font-semibold text-gray-800">📝 Dernières notes</p>
          <button onClick={() => setActiveTab('notes')} className="text-[#0F5DFF] text-xs flex items-center gap-1">
            Voir tout <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </button>
        </div>
        {notes.slice(0, 3).map((note, idx) => (
          <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
            <div>
              <p className="font-medium text-sm">{note.matiere}</p>
              <p className="text-xs text-gray-400">Coeff {note.coefficient}</p>
            </div>
            <p className={`text-xl font-bold ${getNoteColor(note.note)}`}>{note.note}/20</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mx-4 mb-4">
        <div onClick={() => setActiveTab('absences')} className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-2">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-orange-500 text-lg" />
          </div>
          <p className="text-xs text-gray-400">Absences</p>
          <p className="text-2xl font-bold text-orange-500">{absences.length}</p>
          <p className="text-[10px] text-gray-400">ce trimestre</p>
        </div>
        <div onClick={() => setActiveTab('absences')} className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
            <FontAwesomeIcon icon={faClock} className="text-blue-500 text-lg" />
          </div>
          <p className="text-xs text-gray-400">Retards</p>
          <p className="text-2xl font-bold text-blue-500">1</p>
          <p className="text-[10px] text-gray-400">ce trimestre</p>
        </div>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-3">
          <p className="font-semibold text-gray-800">📚 Devoirs à venir</p>
          <button onClick={() => setActiveTab('devoirs')} className="text-[#0F5DFF] text-xs flex items-center gap-1">
            Voir tout <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </button>
        </div>
        {devoirs.slice(0, 2).map((devoir) => (
          <div key={devoir.id} onClick={() => handleVoirDetail('devoir', devoir.id)} className="mb-3 last:mb-0 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition">
            <div className="flex justify-between items-center mb-1">
              <p className="font-medium text-[#0F5DFF] text-sm">{devoir.matiere}</p>
              <div className="flex items-center gap-1">
                <FontAwesomeIcon icon={faCalendarAlt} className="text-gray-300 text-xs" />
                <span className="text-xs text-gray-400">{devoir.date}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500">{devoir.description}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${getPrioriteColor(devoir.priorite)}`}>
              {devoir.priorite === 'haute' ? '⚠️ Urgent' : devoir.priorite === 'moyenne' ? '📌 À faire' : '📖 À réviser'}
            </span>
          </div>
        ))}
      </div>
    </>
  );

  const renderNotes = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">📝 Mes notes</h2>
          <button onClick={() => setActiveTab('home')} className="text-[#0F5DFF] text-sm">Retour</button>
        </div>
        <div className="mb-4 p-3 bg-blue-50 rounded-xl">
          <p className="text-sm text-gray-600">Moyenne générale : <span className="font-bold text-blue-600 text-lg">{eleve.moyenne}/20</span></p>
          <p className="text-xs text-gray-500">Rang : {eleve.rang}/{eleve.totalEleves} dans la classe</p>
        </div>
        <div className="space-y-3">
          {(showAllNotes ? notes : notes.slice(0, 5)).map((note, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
              <div>
                <p className="font-medium">{note.matiere}</p>
                <p className="text-xs text-gray-400">Coefficient {note.coefficient}</p>
                <p className="text-xs text-gray-500 italic">{note.appreciation}</p>
              </div>
              <div className="text-right">
                <p className={`text-xl font-bold ${getNoteColor(note.note)}`}>{note.note}/20</p>
              </div>
            </div>
          ))}
        </div>
        {notes.length > 5 && (
          <button onClick={() => setShowAllNotes(!showAllNotes)} className="w-full mt-4 text-center text-[#0F5DFF] text-sm py-2">
            {showAllNotes ? 'Voir moins' : 'Voir toutes les notes'}
          </button>
        )}
      </div>
    </div>
  );

  const renderAbsences = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">📋 Mes absences</h2>
          <button onClick={() => setActiveTab('home')} className="text-[#0F5DFF] text-sm">Retour</button>
        </div>
        <div className="space-y-3">
          {absences.map((a, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
              <div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${a.justifiee ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className="font-medium">{new Date(a.date).toLocaleDateString('fr-FR')}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">{a.motif || 'Absence non justifiée'}</p>
                <p className="text-xs text-gray-400">{a.heures} heures d'absence</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${a.justifiee ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {a.justifiee ? 'Justifiée' : 'Non justifiée'}
              </span>
            </div>
          ))}
        </div>
        {absences.length === 0 && <p className="text-center text-gray-400 py-8">✅ Aucune absence enregistrée</p>}
      </div>
    </div>
  );

  const renderDevoirs = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">📚 Mes devoirs</h2>
          <button onClick={() => setActiveTab('home')} className="text-[#0F5DFF] text-sm">Retour</button>
        </div>
        <div className="space-y-3">
          {(showAllDevoirs ? devoirs : devoirs.slice(0, 4)).map((devoir) => (
            <div key={devoir.id} className="border border-gray-100 rounded-xl p-3">
              <div className="flex justify-between items-start mb-1">
                <p className="font-medium text-[#0F5DFF]">{devoir.matiere}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${getPrioriteColor(devoir.priorite)}`}>
                  {devoir.priorite === 'haute' ? 'Urgent' : devoir.priorite === 'moyenne' ? 'À faire' : 'À réviser'}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-2">{devoir.description}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1">
                  <FontAwesomeIcon icon={faCalendarAlt} className="text-gray-300 text-xs" />
                  <span className="text-xs text-gray-400">À rendre le {devoir.date}</span>
                </div>
                <button onClick={() => handleVoirDetail('devoir', devoir.id)} className="text-[#0F5DFF] text-xs">Détails</button>
              </div>
            </div>
          ))}
        </div>
        {devoirs.length > 4 && (
          <button onClick={() => setShowAllDevoirs(!showAllDevoirs)} className="w-full mt-4 text-center text-[#0F5DFF] text-sm py-2">
            {showAllDevoirs ? 'Voir moins' : 'Voir tous les devoirs'}
          </button>
        )}
      </div>
    </div>
  );

  const renderEmploi = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">📅 Mon emploi du temps</h2>
          <button onClick={() => setActiveTab('home')} className="text-[#0F5DFF] text-sm">Retour</button>
        </div>
        <div className="space-y-4">
          {emploiDuTemps.map((jour) => (
            <div key={jour.jour} className="border-b last:border-0 pb-3">
              <p className="font-bold text-gray-700 mb-2">{jour.jour}</p>
              <div className="space-y-1">
                {jour.cours.map((cours, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500 w-16">{cours.heure}</span>
                      <span className="font-medium text-gray-800">{cours.matiere}</span>
                    </div>
                    <span className="text-xs text-gray-400">Salle {cours.salle}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProfil = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">👤 Mon profil</h2>
          <button onClick={() => setActiveTab('home')} className="text-[#0F5DFF] text-sm">Retour</button>
        </div>
        <div className="flex flex-col items-center mb-4">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-3">
            <span className="text-white text-3xl font-bold">{eleve.prenom[0]}{eleve.nom[0]}</span>
          </div>
          <p className="font-bold text-lg">{eleve.prenom} {eleve.nom}</p>
          <p className="text-gray-500 text-sm">Élève en {eleve.classe}</p>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Matricule</span>
            <span className="font-medium">CI20240001</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Classe</span>
            <span className="font-medium">{eleve.classe}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-500">Email scolaire</span>
            <span className="font-medium text-sm">{eleve.prenom}.{eleve.nom}@eduauco.ci</span>
          </div>
          <button className="w-full mt-4 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 transition" onClick={onLogout}>
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return renderHome();
      case 'notes': return renderNotes();
      case 'absences': return renderAbsences();
      case 'devoirs': return renderDevoirs();
      case 'emploi': return renderEmploi();
      case 'profil': return renderProfil();
      default: return renderHome();
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-['Inter'] pb-20">
      <div className="px-5 pt-5 pb-4 flex justify-between items-start">
        <div>
          <p className="text-[#6B7280] text-sm">Bonjour,</p>
          <h1 className="text-2xl font-bold text-[#1E293B]">{eleve.prenom} 👋</h1>
        </div>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="relative">
            <FontAwesomeIcon icon={faBell} className="text-[#0F5DFF] text-xl" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">3</span>
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50">
              <button onClick={() => { setActiveTab('profil'); setShowMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Mon profil</button>
              <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Déconnexion</button>
            </div>
          )}
        </div>
      </div>

      {renderContent()}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-lg rounded-t-2xl z-50">
        <div className="flex justify-around py-2">
          <button onClick={() => setActiveTab('home')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faHome} className={`text-xl ${activeTab === 'home' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'home' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Accueil</span>
          </button>
          <button onClick={() => setActiveTab('notes')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faBookOpen} className={`text-xl ${activeTab === 'notes' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'notes' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Notes</span>
          </button>
          <button onClick={() => setActiveTab('emploi')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faCalendarAlt} className={`text-xl ${activeTab === 'emploi' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 text-center leading-tight ${activeTab === 'emploi' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Emploi du<br/>temps</span>
          </button>
          <button onClick={() => setActiveTab('devoirs')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faFileAlt} className={`text-xl ${activeTab === 'devoirs' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'devoirs' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Devoirs</span>
          </button>
          <button onClick={() => setActiveTab('profil')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faUser} className={`text-xl ${activeTab === 'profil' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'profil' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Profil</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default DashboardEleve;