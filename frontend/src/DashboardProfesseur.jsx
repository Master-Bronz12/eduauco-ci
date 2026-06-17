import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHouse, faChalkboardUser, faUsers, faClock, faFilePen, 
  faBookOpen, faComments, faChartSimple, faBell, faChevronDown,
  faCalendar, faArrowRight, faCircleCheck, faCloudArrowUp,
  faSpinner, faUserCircle, faSave, faTrash, faPlus,
  faSignOutAlt, faUser, faGear, faCheck, faXmark, faEye
} from '@fortawesome/free-solid-svg-icons';
import NotesModule from './NotesModule';

const API_URL = 'http://localhost:3000/api';

function DashboardProfesseur({ user, onLogout, token }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [currentDate] = useState(new Date());
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  
  const [stats, setStats] = useState({ classes: 0, eleves: 0 });
  const [classes, setClasses] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [selectedClasse, setSelectedClasse] = useState('');
  const [selectedMatiere, setSelectedMatiere] = useState('');
  const [selectedTrimestre, setSelectedTrimestre] = useState('1');
  const [selectedType, setSelectedType] = useState('3');
  const [types, setTypes] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [notes, setNotes] = useState({});

  // States pour les absences
  const [absencesData, setAbsencesData] = useState([]);
  const [selectedEleve, setSelectedEleve] = useState('');
  const [absenceDate, setAbsenceDate] = useState(new Date().toISOString().split('T')[0]);
  const [motif, setMotif] = useState('');
  const [justifiee, setJustifiee] = useState(false);
  const [absenceStats, setAbsenceStats] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, classesRes, matieresRes, typesRes] = await Promise.all([
        axios.get(API_URL + '/professeur/stats', config),
        axios.get(API_URL + '/professeur/classes', config),
        axios.get(API_URL + '/professeur/matieres', config),
        axios.get(API_URL + '/notes/types', config)
      ]);
      
      setStats(statsRes.data);
      setClasses(classesRes.data);
      setMatieres(matieresRes.data);
      setTypes(typesRes.data);
    } catch (error) {
      console.error('Erreur chargement:', error);
      showToast('Erreur de connexion au serveur', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchEleves = async (classeId) => {
    if (!classeId) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/professeur/eleves/' + classeId, config);
      setEleves(res.data);
      
      const notesObj = {};
      res.data.forEach(e => { notesObj[e.id] = ''; });
      setNotes(notesObj);
    } catch (error) {
      console.error('Erreur chargement élèves:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fonctions pour les absences - CORRIGÉES
  const fetchAbsences = async () => {
    if (!selectedEleve) {
      console.log('Aucun élève sélectionné');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      console.log('Récupération des absences pour eleve_id:', selectedEleve);
      
      const res = await axios.get(API_URL + '/absences/eleve/' + selectedEleve, config);
      console.log('Absences reçues:', res.data);
      setAbsencesData(res.data);
      
      const statsRes = await axios.get(API_URL + '/absences/stats/eleve/' + selectedEleve, config);
      console.log('Stats reçues:', statsRes.data);
      setAbsenceStats(statsRes.data);
    } catch (error) {
      console.error('Erreur fetchAbsences:', error);
      showToast('Erreur chargement absences: ' + (error.response?.data?.error || error.message), 'error');
    }
  };

  const signalerAbsence = async () => {
    console.log('=== Signalement absence ===');
    console.log('selectedEleve:', selectedEleve);
    console.log('absenceDate:', absenceDate);
    console.log('motif:', motif);
    console.log('justifiee:', justifiee);
    
    if (!selectedEleve || !absenceDate) {
      showToast('Sélectionnez un élève et une date', 'error');
      return;
    }
    
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.post(API_URL + '/absences', {
        eleve_id: parseInt(selectedEleve),
        date: absenceDate,
        justifiee: justifiee,
        motif: motif || null
      }, config);
      console.log('Réponse:', response.data);
      showToast('Absence signalée avec succès', 'success');
      
      // Recharger les absences après ajout
      await fetchAbsences();
      setMotif('');
      setJustifiee(false);
    } catch (error) {
      console.error('Erreur signalement:', error);
      showToast('Erreur lors du signalement: ' + (error.response?.data?.error || error.message), 'error');
    }
  };

  const justifierAbsence = async (absenceId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(API_URL + '/absences/' + absenceId + '/justifier', { motif: 'Justifié' }, config);
      showToast('Absence justifiée avec succès', 'success');
      fetchAbsences();
    } catch (error) {
      console.error('Erreur justification:', error);
      showToast('Erreur lors de la justification', 'error');
    }
  };

  const handleNoteChange = (eleveId, value) => {
    if (value < 0) value = 0;
    if (value > 20) value = 20;
    setNotes(prev => ({ ...prev, [eleveId]: value }));
  };

  const saveNote = async (eleveId) => {
    if (!selectedMatiere) {
      showToast('Sélectionnez une matière', 'error');
      return;
    }
    const valeur = notes[eleveId];
    if (!valeur || valeur === '') {
      showToast('Veuillez saisir une note', 'error');
      return;
    }
    if (valeur < 0 || valeur > 20) {
      showToast('La note doit être entre 0 et 20', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(API_URL + '/notes', {
        eleve_id: eleveId,
        matiere_id: selectedMatiere,
        type_evaluation_id: selectedType,
        valeur: parseFloat(valeur),
        trimestre: selectedTrimestre
      }, config);
      showToast('Note enregistrée avec succès', 'success');
      setNotes(prev => ({ ...prev, [eleveId]: '' }));
    } catch (error) {
      console.error('Erreur:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveAllNotes = async () => {
    if (!selectedMatiere) {
      showToast('Sélectionnez une matière', 'error');
      return;
    }
    
    setLoading(true);
    let successCount = 0;
    
    for (const eleve of eleves) {
      const valeur = notes[eleve.id];
      if (valeur && valeur !== '' && valeur >= 0 && valeur <= 20) {
        try {
          const config = { headers: { Authorization: `Bearer ${token}` } };
          await axios.post(API_URL + '/notes', {
            eleve_id: eleve.id,
            matiere_id: selectedMatiere,
            type_evaluation_id: selectedType,
            valeur: parseFloat(valeur),
            trimestre: selectedTrimestre
          }, config);
          successCount++;
          setNotes(prev => ({ ...prev, [eleve.id]: '' }));
        } catch (error) {
          console.error('Erreur pour', eleve.nom, eleve.prenom);
        }
      }
    }
    
    showToast(`${successCount} note(s) enregistrée(s)`, 'success');
    setLoading(false);
  };

  useEffect(() => { fetchAllData(); }, []);

  useEffect(() => {
    if (selectedClasse) fetchEleves(selectedClasse);
  }, [selectedClasse]);

  // Effet pour charger les absences quand un élève est sélectionné
  useEffect(() => {
    if (selectedEleve) {
      console.log('selectedEleve changé, chargement des absences pour ID:', selectedEleve);
      fetchAbsences();
    }
  }, [selectedEleve]);

  const formatDate = (date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    const handleClickOutside = () => setProfileMenuOpen(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: faHouse },
    { id: 'notes', label: 'Saisie des notes', icon: faFilePen },
    { id: 'absences', label: 'Absences', icon: faClock },
    { id: 'devoirs', label: 'Devoirs', icon: faBookOpen },
    { id: 'emploi', label: 'Emploi du temps', icon: faCalendar },
    { id: 'communications', label: 'Messages', icon: faComments }
  ];

  const renderDashboard = () => (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-5 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bonjour {user?.prenom} {user?.nom} 👋</h2>
        <p className="text-gray-500 mt-1">📚 Bienvenue sur votre espace professeur</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-blue-600">{stats.classes}</span><p className="text-gray-500 text-sm mt-1">Classes</p></div>
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faChalkboardUser} className="text-blue-500 text-xl" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-green-600">{stats.eleves}</span><p className="text-gray-500 text-sm mt-1">Élèves</p></div>
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faUsers} className="text-green-500 text-xl" /></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Mes classes</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {classes.map(c => (
            <div key={c.id} className="border rounded-xl p-4 hover:shadow-md transition cursor-pointer" onClick={() => { setSelectedClasse(c.id); setActiveMenu('notes'); }}>
              <div className="flex justify-between">
                <div><p className="font-semibold">{c.nom}</p><p className="text-xs text-gray-400">{c.niveau_nom}</p></div>
                <div className="text-right"><FontAwesomeIcon icon={faArrowRight} className="text-gray-400" /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSaisieNotes = () => <NotesModule token={token} />;

  const renderAbsences = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="text-xl font-bold mb-4">📋 Gestion des absences</h2>

      {absenceStats && selectedEleve && (
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{absenceStats.total || 0}</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{absenceStats.justifiees || 0}</p>
            <p className="text-xs text-gray-500">Justifiées</p>
          </div>
          <div className="bg-red-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{absenceStats.non_justifiees || 0}</p>
            <p className="text-xs text-gray-500">Non justifiées</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">👤 Élève</label>
          <select 
            value={selectedEleve} 
            onChange={(e) => {
              console.log('Sélection élève:', e.target.value);
              setSelectedEleve(e.target.value);
            }} 
            className="w-full border rounded-lg p-2"
          >
            <option value="">Sélectionner un élève</option>
            {eleves.map(e => <option key={e.id} value={e.id}>{e.nom} {e.prenom}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">📅 Date</label>
          <input type="date" value={absenceDate} onChange={(e) => setAbsenceDate(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">📝 Motif</label>
          <input type="text" placeholder="Motif de l'absence" value={motif} onChange={(e) => setMotif(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div className="flex items-center gap-2 mt-6">
          <input type="checkbox" id="justifiee" checked={justifiee} onChange={(e) => setJustifiee(e.target.checked)} className="w-4 h-4" />
          <label htmlFor="justifiee" className="text-sm">✓ Absence justifiée</label>
        </div>
      </div>

      <button onClick={signalerAbsence} className="bg-[#0F5DFF] text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition flex items-center gap-2">
        <FontAwesomeIcon icon={faPlus} /> Signaler l'absence
      </button>

      {selectedEleve && (
        <div className="mt-6">
          <h3 className="font-semibold mb-3">📋 Historique des absences</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm">Date</th>
                  <th className="px-4 py-2 text-left text-sm">Statut</th>
                  <th className="px-4 py-2 text-left text-sm">Motif</th>
                  <th className="px-4 py-2 text-left text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {absencesData.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-4 text-gray-400">Aucune absence enregistrée</td></tr>
                ) : (
                  absencesData.map(a => (
                    <tr key={a.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm">{new Date(a.date).toLocaleDateString('fr-FR')}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${a.justifiee ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {a.justifiee ? 'Justifiée' : 'Non justifiée'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm">{a.motif || '-'}</td>
                      <td className="px-4 py-2">
                        {!a.justifiee && (
                          <button onClick={() => justifierAbsence(a.id)} className="text-blue-500 text-sm hover:underline flex items-center gap-1">
                            <FontAwesomeIcon icon={faCheck} className="text-xs" /> Justifier
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderDefault = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="text-xl font-bold mb-4">{menuItems.find(m => m.id === activeMenu)?.label}</h2>
      <div className="text-center py-12 text-gray-400">Module en construction</div>
    </div>
  );

  const renderContent = () => {
    if (activeMenu === 'dashboard') return renderDashboard();
    if (activeMenu === 'notes') return renderSaisieNotes();
    if (activeMenu === 'absences') return renderAbsences();
    return renderDefault();
  };

  if (loading) return <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center"><FontAwesomeIcon icon={faSpinner} className="text-4xl text-blue-500 animate-spin" /></div>;

  return (
    <div className="flex h-screen bg-[#F5F7FB] font-['Inter'] overflow-hidden">
      {toast.show && <div className={`fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-white text-sm ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>{toast.message}</div>}

      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-[#0A2D63] to-[#0D417E] transition-all duration-300 flex flex-col shadow-xl overflow-y-auto`}>
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center"><FontAwesomeIcon icon={faBookOpen} className="text-[#0A2D63]" /></div>
            {sidebarOpen && <div><div className="text-white font-bold">EDUAUTO CI</div><div className="text-white/40 text-xs">Espace Professeur</div></div>}
          </div>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-1">
          {menuItems.map((item) => (
            <button key={item.id} onClick={() => setActiveMenu(item.id)} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition ${activeMenu === item.id ? 'bg-[#0F5DFF] text-white' : 'text-white/70 hover:bg-white/10'}`}>
              <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              {sidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="px-3 pb-6">
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex justify-between mb-2"><span className="text-white text-xs"><FontAwesomeIcon icon={faCloudArrowUp} className="mr-1" />Mode hors ligne</span><div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div></div>
            {sidebarOpen && <><p className="text-white/40 text-xs">Dernière synchro</p><p className="text-white text-sm">{formatDate(currentDate)} 14:30</p></>}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-6 py-3 shadow-sm h-[70px] flex items-center">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
              <h1 className="text-xl font-bold">{menuItems.find(m => m.id === activeMenu)?.label}</h1>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative"><FontAwesomeIcon icon={faBell} className="text-gray-500" /><span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full">3</span></button>
              <div className="relative">
                <button onClick={(e) => { e.stopPropagation(); setProfileMenuOpen(!profileMenuOpen); }} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-full transition">
                  <div className="w-9 h-9 bg-gradient-to-br from-[#0F5DFF] to-[#0A2D63] rounded-full flex items-center justify-center text-white">MK</div>
                  <div className="hidden md:block"><p className="text-sm font-semibold">{user?.prenom} {user?.nom}</p><p className="text-xs text-gray-500">Professeur</p></div>
                  <FontAwesomeIcon icon={faChevronDown} className="text-gray-400 text-xs" />
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border z-50">
                    <div className="py-2">
                      <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"><FontAwesomeIcon icon={faUser} className="text-gray-400" /> Mon profil</button>
                      <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"><FontAwesomeIcon icon={faGear} className="text-gray-400" /> Paramètres</button>
                      <hr className="my-1" />
                      <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex justify-between items-end mb-6">
            <div><h2 className="text-2xl font-bold">{menuItems.find(m => m.id === activeMenu)?.label}</h2></div>
            <div className="bg-white border rounded-xl px-4 py-2 flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} className="text-blue-500" /><span className="text-sm">Aujourd'hui, {formatDate(currentDate)}</span><FontAwesomeIcon icon={faArrowRight} className="text-gray-400 text-xs" /></div>
          </div>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default DashboardProfesseur;