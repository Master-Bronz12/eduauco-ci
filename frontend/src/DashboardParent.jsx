import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBell, faUserCircle, faExclamationTriangle, faClock, 
  faCalendarAlt, faBookOpen, faComments, faUser, faHome,
  faChartLine, faSpinner, faWallet, faEye, faArrowRight
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function DashboardParent({ user, onLogout, token }) {
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(false);
  const [selectedEnfant, setSelectedEnfant] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showAllDevoirs, setShowAllDevoirs] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);
  
  const [enfants, setEnfants] = useState([]);
  const [stats, setStats] = useState({ moyenne: 11.2, absences: 5, retards: 2 });
  const [notes, setNotes] = useState([
    { matiere: 'Mathématiques', note: 12.5, coefficient: 4 },
    { matiere: 'Français', note: 11.0, coefficient: 4 },
    { matiere: 'Anglais', note: 14.0, coefficient: 3 },
    { matiere: 'Histoire', note: 10.5, coefficient: 2 }
  ]);
  const [devoirs, setDevoirs] = useState([
    { id: 1, matiere: 'Mathématiques', description: 'Exercices page 45', date: '15/05/2025', progression: 60 },
    { id: 2, matiere: 'Français', description: 'Rédaction sur les vacances', date: '18/05/2025', progression: 30 },
    { id: 3, matiere: 'Anglais', description: 'Apprendre les verbes irréguliers', date: '20/05/2025', progression: 10 },
    { id: 4, matiere: 'Histoire', description: 'Préparer exposé', date: '22/05/2025', progression: 0 }
  ]);
  const [absences, setAbsences] = useState([
    { date: '2025-05-10', justifiee: false, motif: 'Maladie' },
    { date: '2025-05-05', justifiee: true, motif: 'Rendez-vous médical' },
    { date: '2025-04-28', justifiee: false, motif: 'Retard' }
  ]);
  const [paiements, setPaiements] = useState([
    { libelle: 'Scolarité T1', montant: 25000, paye: 25000, date: '2025-01-15', status: 'paye' },
    { libelle: 'Scolarité T2', montant: 25000, paye: 0, date: '2025-05-31', status: 'impaye' },
    { libelle: 'Cantine', montant: 15000, paye: 10000, date: '2025-05-30', status: 'partiel' }
  ]);

  const fetchEnfants = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/parent/enfants', config);
      setEnfants(res.data);
      if (res.data.length > 0) setSelectedEnfant(res.data[0]);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEnfants(); }, []);

  const formatDate = () => {
    const date = new Date();
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handlePayer = () => {
    alert('🔜 Redirection vers le module de paiement Mobile Money');
  };

  const handleVoirToutDevoirs = () => setShowAllDevoirs(!showAllDevoirs);
  const handleVoirToutNotes = () => setShowAllNotes(!showAllNotes);
  const handleVoirDetail = (type, id) => alert(`🔜 Détails du ${type} (ID: ${id})`);

  if (loading) return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
      <FontAwesomeIcon icon={faSpinner} className="text-4xl text-blue-500 animate-spin" />
    </div>
  );

  const renderHome = () => (
    <>
      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <FontAwesomeIcon icon={faUserCircle} className="text-blue-500 text-2xl" />
          </div>
          <div>
            <p className="font-bold text-gray-800">Franck Kouassi</p>
            <p className="text-xs text-gray-400">Classe: 4e A</p>
          </div>
        </div>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs text-gray-400">Moyenne Générale</p>
          <p className="text-[10px] text-gray-300">Dernière mise à jour: {formatDate()}</p>
        </div>
        <div className="flex justify-between items-end">
          <div>
            <span className="text-4xl font-bold text-gray-800">11.2</span>
            <span className="text-sm text-gray-400">/20</span>
          </div>
          <div className="text-green-500">
            <FontAwesomeIcon icon={faChartLine} className="text-lg" />
          </div>
        </div>
        <div className="mt-3 h-8 flex items-end gap-1">
          <div className="w-6 h-3 bg-blue-100 rounded"></div>
          <div className="w-6 h-5 bg-blue-200 rounded"></div>
          <div className="w-6 h-8 bg-blue-400 rounded"></div>
          <div className="w-6 h-6 bg-blue-300 rounded"></div>
          <div className="w-6 h-4 bg-blue-200 rounded"></div>
          <div className="w-6 h-7 bg-blue-300 rounded"></div>
          <div className="w-6 h-9 bg-blue-500 rounded"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mx-4 mb-4">
        <div onClick={() => setActiveTab('absences')} className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-2">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-orange-500 text-lg" />
          </div>
          <p className="text-xs text-gray-400">Absences</p>
          <p className="text-3xl font-bold text-orange-500">{stats.absences}</p>
          <p className="text-[10px] text-gray-400">ce mois</p>
        </div>
        <div onClick={() => setActiveTab('absences')} className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
            <FontAwesomeIcon icon={faClock} className="text-blue-500 text-lg" />
          </div>
          <p className="text-xs text-gray-400">Retards</p>
          <p className="text-3xl font-bold text-blue-500">{stats.retards}</p>
          <p className="text-[10px] text-gray-400">ce mois</p>
        </div>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <p className="text-xs text-gray-400 mb-2">Paiement en cours</p>
        <p className="text-2xl font-bold text-gray-800">25 000 FCFA</p>
        <p className="text-xs text-gray-400 mt-1">Échéance: 31/05/2025</p>
        <button onClick={handlePayer} className="w-full mt-4 bg-[#0F5DFF] text-white py-3 rounded-lg font-bold text-sm uppercase hover:bg-blue-700 transition">
          PAYER MAINTENANT
        </button>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl shadow-sm p-4">
        <div className="flex justify-between items-center mb-3">
          <p className="font-semibold text-gray-800">Devoirs à venir</p>
          <button onClick={handleVoirToutDevoirs} className="text-[#0F5DFF] text-xs flex items-center gap-1">
            {showAllDevoirs ? 'Voir moins' : 'Voir tout'} <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
          </button>
        </div>
        {(showAllDevoirs ? devoirs : devoirs.slice(0, 2)).map((devoir) => (
          <div key={devoir.id} onClick={() => handleVoirDetail('devoir', devoir.id)} className="mb-3 last:mb-0 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition">
            <div className="flex justify-between items-center mb-1">
              <p className="font-medium text-[#0F5DFF] text-sm">{devoir.matiere}</p>
              <div className="flex items-center gap-1">
                <FontAwesomeIcon icon={faCalendarAlt} className="text-gray-300 text-xs" />
                <span className="text-xs text-gray-400">{devoir.date}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-1">{devoir.description}</p>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: devoir.progression + '%' }}></div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderNotes = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Notes de {selectedEnfant?.prenom || 'Franck'}</h2>
        <div className="space-y-3">
          {(showAllNotes ? notes : notes.slice(0, 3)).map((note, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
              <div><p className="font-medium">{note.matiere}</p><p className="text-xs text-gray-400">Coefficient {note.coefficient}</p></div>
              <div className={`text-right`}><p className={`text-xl font-bold ${note.note < 10 ? 'text-red-500' : 'text-green-600'}`}>{note.note}/20</p></div>
            </div>
          ))}
        </div>
        {notes.length > 3 && <button onClick={handleVoirToutNotes} className="w-full mt-4 text-center text-[#0F5DFF] text-sm py-2">{showAllNotes ? 'Voir moins' : 'Voir toutes les notes'}</button>}
      </div>
    </div>
  );

  const renderAbsences = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Absences de {selectedEnfant?.prenom || 'Franck'}</h2>
        <div className="space-y-3">
          {absences.map((a, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
              <div><p className="font-medium">{new Date(a.date).toLocaleDateString('fr-FR')}</p><p className="text-xs text-gray-500">{a.motif || 'Absence non justifiée'}</p></div>
              <span className={`text-xs px-2 py-1 rounded-full ${a.justifiee ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{a.justifiee ? 'Justifiée' : 'Non justifiée'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPaiements = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">💰 Historique des paiements</h2>
        <div className="space-y-3">
          {paiements.map((p, idx) => (
            <div key={idx} className="py-2 border-b last:border-0">
              <div className="flex justify-between items-center">
                <div><p className="font-medium">{p.libelle}</p><p className="text-xs text-gray-400">{new Date(p.date).toLocaleDateString('fr-FR')}</p></div>
                <div className="text-right"><p className="font-bold text-green-600">{p.paye.toLocaleString()} FCFA</p><p className="text-xs text-gray-400">Sur {p.montant.toLocaleString()} FCFA</p></div>
              </div>
              <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: `${(p.paye / p.montant) * 100}%` }}></div></div>
            </div>
          ))}
        </div>
        <button onClick={handlePayer} className="w-full mt-4 bg-[#0F5DFF] text-white py-2 rounded-lg font-bold text-sm uppercase hover:bg-blue-700 transition">Effectuer un paiement</button>
      </div>
    </div>
  );

  const renderProfil = () => (
    <div className="mx-4 mt-4 mb-20">
      <div className="bg-white rounded-2xl shadow-sm p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">👤 Mon profil</h2>
        <div className="flex flex-col items-center mb-4">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-3"><FontAwesomeIcon icon={faUserCircle} className="text-blue-500 text-5xl" /></div>
          <p className="font-bold text-lg">{user?.prenom} {user?.nom}</p>
          <p className="text-gray-500 text-sm">Parent</p>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b"><span className="text-gray-500">Téléphone</span><span className="font-medium">{user?.telephone || '06 06 06 06 06'}</span></div>
          <div className="flex justify-between py-2 border-b"><span className="text-gray-500">Email</span><span className="font-medium">{user?.email || 'parent@email.com'}</span></div>
          <button className="w-full mt-4 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 transition" onClick={onLogout}>Se déconnecter</button>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return renderHome();
      case 'notes': return renderNotes();
      case 'absences': return renderAbsences();
      case 'paiements': return renderPaiements();
      case 'profil': return renderProfil();
      default: return renderHome();
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-['Inter'] pb-20">
      <div className="px-5 pt-5 pb-4 flex justify-between items-start">
        <div><p className="text-[#6B7280] text-sm">Bonjour,</p><h1 className="text-2xl font-bold text-[#1E293B]">{user?.prenom || 'Mme'} {user?.nom || 'Kouadio'} 👋</h1></div>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="relative"><FontAwesomeIcon icon={faBell} className="text-[#0F5DFF] text-xl" /><span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">2</span></button>
          {showMenu && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50"><button onClick={() => { setActiveTab('profil'); setShowMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Mon profil</button><button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Déconnexion</button></div>)}
        </div>
      </div>

      {renderContent()}

      {/* Barre de navigation inférieure - TOUJOURS VISIBLE */}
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
          <button onClick={() => setActiveTab('absences')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faExclamationTriangle} className={`text-xl ${activeTab === 'absences' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'absences' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Absences</span>
          </button>
          <button onClick={() => setActiveTab('paiements')} className="flex flex-col items-center py-1 px-4">
            <FontAwesomeIcon icon={faWallet} className={`text-xl ${activeTab === 'paiements' ? 'text-[#0F5DFF]' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1 ${activeTab === 'paiements' ? 'text-[#0F5DFF]' : 'text-gray-400'}`}>Finances</span>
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

export default DashboardParent;