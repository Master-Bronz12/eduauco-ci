import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHouse, faUsers, faSchool, faClock, faFilePen, faComments, 
  faChartSimple, faBell, faChevronDown, faCheck, faXmark, 
  faCalendar, faArrowRight, faCircleCheck, faCircleExclamation, 
  faCloudArrowUp, faSpinner, faUserCircle, faEye, faEnvelope,
  faBookOpen, faList, faFilter, faSignOutAlt, faUser, faGear
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function DashboardEducateur({ user, onLogout, token }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [currentDate] = useState(new Date());
  const [selectedNiveau, setSelectedNiveau] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  
  const [stats, setStats] = useState({ eleves: 0, presence: 85, absences: 0 });
  const [niveaux, setNiveaux] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [presenceParNiveau, setPresenceParNiveau] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [recentActivity] = useState([
    { time: '14:30', action: 'Absence signalée pour KOUASSI Franck', icon: '⚠️' },
    { time: '11:00', action: 'Note saisie par M. Yao (Maths 4e A)', icon: '📝' },
    { time: '09:15', action: 'Nouvel élève inscrit: TRAORÉ Adama', icon: '👨‍🎓' }
  ]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, niveauxRes, elevesRes, presenceRes, exceptionsRes] = await Promise.all([
        axios.get(`${API_URL}/educateur/stats`, config),
        axios.get(`${API_URL}/educateur/niveaux`, config),
        axios.get(`${API_URL}/educateur/eleves`, config),
        axios.get(`${API_URL}/educateur/presences-par-niveau`, config),
        axios.get(`${API_URL}/educateur/exceptions`, config)
      ]);
      
      setStats(statsRes.data);
      setNiveaux(niveauxRes.data);
      setEleves(elevesRes.data);
      setPresenceParNiveau(presenceRes.data);
      setExceptions(exceptionsRes.data);
    } catch (error) {
      console.error('Erreur chargement:', error);
      showToast('Erreur de connexion au serveur', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExceptionAction = async (id, action) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${API_URL}/educateur/exceptions/${id}/handle`, { action }, config);
      showToast(`✅ ${action} effectué`, 'success');
      fetchAllData();
    } catch (error) {
      showToast(`❌ Erreur`, 'error');
    }
  };

  const filterByNiveau = async (niveauId) => {
    setSelectedNiveau(niveauId);
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${API_URL}/educateur/eleves?niveau_id=${niveauId}`, config);
      setEleves(res.data);
    } catch (error) {
      console.error('Erreur filtre:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllData(); }, []);

  const formatDate = (date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    const handleClickOutside = () => setProfileMenuOpen(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: faHouse },
    { id: 'eleves', label: 'Mes élèves', icon: faUsers },
    { id: 'absences', label: 'Absences', icon: faClock },
    { id: 'notes', label: 'Notes', icon: faFilePen },
    { id: 'communications', label: 'Communications', icon: faComments },
    { id: 'rapports', label: 'Rapports', icon: faChartSimple }
  ];

  const renderDashboard = () => (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bonjour {user?.prenom} {user?.nom}</h2>
        <p className="text-gray-500 mt-1">Niveaux assignés : {niveaux.map(n => n.nom).join(' | ')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-blue-600">{stats.eleves}</span><p className="text-gray-500 text-sm mt-1">Élèves</p></div>
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faUsers} className="text-blue-500 text-xl" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-green-600">{stats.presence}%</span><p className="text-gray-500 text-sm mt-1">Taux de présence</p></div>
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faCircleCheck} className="text-green-500 text-xl" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-orange-600">{stats.absences}</span><p className="text-gray-500 text-sm mt-1">Absences (semaine)</p></div>
            <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faClock} className="text-orange-500 text-xl" /></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📈 Présences par niveau</h3>
          <div className="space-y-3">
            {presenceParNiveau.map((item) => (
              <div key={item.id || item.nom}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{item.nom}</span>
                  <span>{item.taux_presence}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${item.taux_presence}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">⚠️ Exceptions en attente ({exceptions.length})</h3>
            <button className="text-blue-600 text-sm hover:underline" onClick={fetchAllData}>Rafraîchir</button>
          </div>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {exceptions.map((ex) => (
              <div key={ex.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <FontAwesomeIcon icon={faUserCircle} className="text-gray-400" />
                    <div><p className="font-semibold">{ex.nom} {ex.prenom}</p><p className="text-xs text-gray-400">{ex.classe}</p></div>
                  </div>
                  <span className="px-2 py-1 bg-orange-50 text-orange-600 text-xs rounded-full">En attente</span>
                </div>
                <p className="text-sm text-gray-500 mb-3">{ex.action}</p>
                <div className="flex gap-2">
                  <button onClick={() => handleExceptionAction(ex.id, 'valider')} className="px-3 py-1 border border-green-500 text-green-600 text-xs rounded-lg hover:bg-green-50">✓ Valider</button>
                  <button onClick={() => handleExceptionAction(ex.id, 'annuler')} className="px-3 py-1 border border-red-500 text-red-600 text-xs rounded-lg hover:bg-red-50">✗ Annuler</button>
                  <button className="px-3 py-1 border border-gray-300 text-gray-600 text-xs rounded-lg hover:bg-gray-50">⏱ Reporter</button>
                </div>
              </div>
            ))}
            {exceptions.length === 0 && <p className="text-center text-gray-400 py-8">✅ Aucune exception en attente</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h3 className="text-lg font-semibold text-gray-800">👥 Liste des élèves</h3>
          <div className="flex gap-2">
            <select value={selectedNiveau} onChange={(e) => filterByNiveau(e.target.value)} className="px-3 py-1 border rounded-lg text-sm">
              <option value="">Tous les niveaux</option>
              {niveaux.map(n => <option key={n.id} value={n.id}>{n.nom}</option>)}
            </select>
            <button className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm"><FontAwesomeIcon icon={faFilter} className="mr-1" />Filtrer</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs text-gray-500">Élève</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500">Classe</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500">Moyenne</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500">Absences</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map((e, idx) => (
                <tr key={e.id || idx} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{e.nom} {e.prenom}</td>
                  <td className="px-4 py-3">{e.classe}</td>
                  <td className="px-4 py-3"><span className={e.moyenne < 10 ? 'text-red-500 font-semibold' : 'text-gray-600'}>{e.moyenne || '-'}</span></td>
                  <td className="px-4 py-3">{e.nb_absences || 0}</td>
                  <td className="px-4 py-3">
                    <button className="text-blue-500 hover:text-blue-700 mr-2"><FontAwesomeIcon icon={faEye} /></button>
                    <button className="text-green-500 hover:text-green-700"><FontAwesomeIcon icon={faEnvelope} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 mt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Activité récente</h3>
        {recentActivity.map((act, idx) => (
          <div key={idx} className="flex items-center py-2 border-b border-gray-100 last:border-0">
            <div className="w-8 text-lg">{act.icon}</div>
            <div className="w-16 text-xs text-gray-400 font-mono">{act.time}</div>
            <div className="flex-1 text-sm text-gray-700">{act.action}</div>
          </div>
        ))}
      </div>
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
            {sidebarOpen && <div><div className="text-white font-bold">EDUAUTO CI</div><div className="text-white/40 text-xs">Espace Éducateur</div></div>}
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
                  <div className="hidden md:block"><p className="text-sm font-semibold">{user?.prenom} {user?.nom}</p><p className="text-xs text-gray-500">Éducateur</p></div>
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
            <div><h2 className="text-2xl font-bold">Tableau de bord</h2></div>
            <div className="bg-white border rounded-xl px-4 py-2 flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} className="text-blue-500" /><span className="text-sm">Aujourd'hui, {formatDate(currentDate)}</span><FontAwesomeIcon icon={faArrowRight} className="text-gray-400 text-xs" /></div>
          </div>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default DashboardEducateur;
