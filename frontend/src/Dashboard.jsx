import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NotesModule from './NotesModule';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHouse, faUsers, faChalkboardUser, faSchool, faClock, faFilePen, faWallet, faComments, 
  faChartSimple, faGear, faUser, faMagnifyingGlass, faBell, faChevronDown, 
  faCheck, faXmark, faCalendar, faArrowRight, faCircleCheck, faCircleExclamation, 
  faCloudArrowUp, faUserGroup, faSpinner, faPlus, faTrash, faEdit,
  faBookOpen, faEye, faMoneyBillWave, faList, faChalkboard, faUserCircle,
  faCoins, faPaperPlane, faBan, faPen, faSave, faTimes, faSignOutAlt
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function Dashboard({ user, onLogout, token }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [openSubmenus, setOpenSubmenus] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications] = useState(3);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [currentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  
  const [stats, setStats] = useState({ eleves: 0, presence: 0, impayes: 0, absences: 0 });
  const [attendanceData, setAttendanceData] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [professeurs, setProfesseurs] = useState([]);
  const [classes, setClasses] = useState([]);
  const [matieres, setMatieres] = useState([]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, elevesRes, profsRes, classesRes, matieresRes] = await Promise.all([
        axios.get(`${API_URL}/stats`, config),
        axios.get(`${API_URL}/eleves`, config),
        axios.get(`${API_URL}/professeurs`, config),
        axios.get(`${API_URL}/classes`, config),
        axios.get(`${API_URL}/matieres`, config).catch(() => ({ data: [] }))
      ]);
      
      setStats(statsRes.data);
      setEleves(elevesRes.data);
      setProfesseurs(profsRes.data);
      setClasses(classesRes.data);
      setMatieres(matieresRes.data);
      
      const today = new Date();
      const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      const attendance = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        attendance.push({
          day: days[d.getDay()] + ' ' + d.getDate(),
          taux: 70 + Math.floor(Math.random() * 20)
        });
      }
      setAttendanceData(attendance);
      
      setRecentActivity([
        { time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), action: 'Connexion au système', icon: '🔐' }
      ]);
      
      const exceptionsRes = await axios.get(`${API_URL}/exceptions/pending`, config);
      setExceptions(exceptionsRes.data);
      
    } catch (error) {
      console.error('Erreur chargement:', error);
      showToast('Erreur de connexion au serveur', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExceptionAction = async (id, action) => {
    setProcessingId(id);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${API_URL}/exceptions/${id}/handle`, { action }, config);
      showToast(`✅ ${action} effectué`, 'success');
      fetchAllData();
    } catch (error) {
      showToast('❌ Erreur', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleSave = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (modalType === 'eleve') {
        await axios.post(`${API_URL}/eleves`, formData, config);
        showToast('Élève ajouté avec succès');
      } else if (modalType === 'professeur') {
        await axios.post(`${API_URL}/professeurs`, formData, config);
        showToast('Professeur ajouté avec succès');
      }
      setShowModal(false);
      setFormData({});
      fetchAllData();
    } catch (error) {
      showToast('Erreur lors de l\'enregistrement', 'error');
    }
  };

  const handleDelete = async (type, id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API_URL}/${type}/${id}`, config);
        showToast('Supprimé avec succès');
        fetchAllData();
      } catch (error) {
        showToast('Erreur lors de la suppression', 'error');
      }
    }
  };

  useEffect(() => { fetchAllData(); }, []);

  const formatDate = (date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: faHouse, hasSubmenu: false, submenu: [] },
    { id: 'eleves', label: 'Élèves', icon: faUsers, hasSubmenu: false, submenu: [] },
    { id: 'professeurs', label: 'Professeurs', icon: faChalkboardUser, hasSubmenu: true, submenu: [{ id: 'liste_professeurs', label: 'Liste', icon: faList }] },
    { id: 'classes', label: 'Classes', icon: faSchool, hasSubmenu: false, submenu: [] },
    { id: 'absences', label: 'Absences', icon: faClock, hasSubmenu: false, submenu: [] },
    { id: 'notes', label: 'Notes', icon: faFilePen, hasSubmenu: false, submenu: [] },
    { id: 'finances', label: 'Finances', icon: faWallet, hasSubmenu: false, submenu: [] },
    { id: 'communications', label: 'Communications', icon: faComments, hasSubmenu: false, submenu: [] },
    { id: 'rapports', label: 'Rapports', icon: faChartSimple, hasSubmenu: false, submenu: [] },
    { id: 'parametres', label: 'Paramètres', icon: faGear, hasSubmenu: false, submenu: [] },
    { id: 'utilisateurs', label: 'Utilisateurs', icon: faUser, hasSubmenu: false, submenu: [] },
    { id: 'audit', label: 'Audit', icon: faMagnifyingGlass, hasSubmenu: false, submenu: [] }
  ];

  const renderModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{modalType === 'eleve' ? 'Ajouter un élève' : 'Ajouter un professeur'}</h2>
          <button onClick={() => setShowModal(false)}><FontAwesomeIcon icon={faTimes} /></button>
        </div>
        <div className="space-y-3">
          <input type="text" placeholder="Nom" className="w-full px-3 py-2 border rounded-lg" value={formData.nom || ''} onChange={e => setFormData({...formData, nom: e.target.value})} />
          <input type="text" placeholder="Prénom" className="w-full px-3 py-2 border rounded-lg" value={formData.prenom || ''} onChange={e => setFormData({...formData, prenom: e.target.value})} />
          <input type="text" placeholder="Téléphone" className="w-full px-3 py-2 border rounded-lg" value={formData.telephone || ''} onChange={e => setFormData({...formData, telephone: e.target.value})} />
          <input type="email" placeholder="Email" className="w-full px-3 py-2 border rounded-lg" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
          {modalType === 'professeur' && <input type="text" placeholder="Spécialité" className="w-full px-3 py-2 border rounded-lg" value={formData.specialite || ''} onChange={e => setFormData({...formData, specialite: e.target.value})} />}
          <button onClick={handleSave} className="w-full bg-[#0F5DFF] text-white py-2 rounded-lg"><FontAwesomeIcon icon={faSave} className="mr-2" />Enregistrer</button>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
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
            <div><span className="text-3xl font-bold text-orange-600">{stats.impayes}</span><p className="text-gray-500 text-sm mt-1">Impayés</p></div>
            <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faCircleExclamation} className="text-orange-500 text-xl" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><span className="text-3xl font-bold text-red-600">{stats.absences}</span><p className="text-gray-500 text-sm mt-1">Absences</p></div>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faClock} className="text-red-500 text-xl" /></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm p-5">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">📈 Évolution des présences (7 derniers jours)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip />
              <Line type="monotone" dataKey="taux" stroke="#0F5DFF" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-gray-800">⚠️ Exceptions en attente ({exceptions.length})</h3><button className="text-[#0F5DFF] text-sm hover:underline" onClick={fetchAllData}>Rafraîchir</button></div>
          <div className="space-y-3 max-h-[340px] overflow-y-auto">
            {exceptions.map((ex) => (
              <div key={ex.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2"><FontAwesomeIcon icon={faUserCircle} className="text-gray-400 text-lg" /><div><p className="font-semibold text-gray-800 text-sm">{ex.nom} {ex.prenom}</p>{ex.classe && <p className="text-xs text-gray-400">{ex.classe}</p>}</div></div>
                  <span className="px-2.5 py-1 bg-orange-50 text-orange-600 text-xs rounded-full font-medium">En attente</span>
                </div>
                <p className="text-sm text-gray-500 mb-3">{ex.action}</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => handleExceptionAction(ex.id, 'valider')} disabled={processingId === ex.id} className="px-3 py-1.5 border border-green-500 text-green-600 text-xs rounded-lg hover:bg-green-50 transition flex items-center gap-1.5 font-medium">{processingId === ex.id ? <FontAwesomeIcon icon={faSpinner} className="animate-spin" /> : <FontAwesomeIcon icon={faCheck} />} Valider</button>
                  <button onClick={() => handleExceptionAction(ex.id, 'annuler')} disabled={processingId === ex.id} className="px-3 py-1.5 border border-red-500 text-red-600 text-xs rounded-lg hover:bg-red-50 transition flex items-center gap-1.5 font-medium"><FontAwesomeIcon icon={faXmark} /> Annuler</button>
                </div>
              </div>
            ))}
            {exceptions.length === 0 && <p className="text-center text-gray-400 py-8">✅ Aucune exception en attente</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-6 bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold text-gray-800">📋 Activité récente</h3><button className="text-[#0F5DFF] text-sm hover:underline">Voir tout</button></div>
          <div className="space-y-3">{recentActivity.map((act, idx) => (<div key={idx} className="flex items-center py-2 border-b border-gray-100 last:border-0"><div className="w-8 text-lg">{act.icon}</div><div className="w-16 text-xs text-gray-400 font-mono">{act.time}</div><div className="flex-1 text-sm text-gray-700">{act.action}</div></div>))}</div>
        </div>
        <div className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center"><div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3"><FontAwesomeIcon icon={faChartSimple} className="text-2xl text-blue-600" /></div><p className="font-semibold text-blue-600 text-sm">Rapports</p></div>
            <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center"><div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3"><FontAwesomeIcon icon={faGear} className="text-2xl text-gray-600" /></div><p className="font-semibold text-gray-600 text-sm">Paramètres</p></div>
            <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center"><div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center mb-3"><FontAwesomeIcon icon={faUserGroup} className="text-2xl text-purple-600" /></div><p className="font-semibold text-purple-600 text-sm">Rôles</p></div>
            <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center"><div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-3"><FontAwesomeIcon icon={faComments} className="text-2xl text-green-600" /></div><p className="font-semibold text-green-600 text-sm">Messages</p></div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEleves = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">👥 Gestion des élèves</h2>
        <button onClick={() => { setModalType('eleve'); setShowModal(true); }} className="bg-[#0F5DFF] text-white px-4 py-2 rounded-lg text-sm">
          <FontAwesomeIcon icon={faPlus} className="mr-1" /> Nouvel élève
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs">Nom</th>
              <th className="px-4 py-3 text-left text-xs">Prénom</th>
              <th className="px-4 py-3 text-left text-xs">Classe</th>
              <th className="px-4 py-3 text-left text-xs">Téléphone</th>
              <th className="px-4 py-3 text-left text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {eleves.map(e => (
              <tr key={e.id} className="border-b">
                <td className="px-4 py-3">{e.nom}</td>
                <td className="px-4 py-3">{e.prenom}</td>
                <td className="px-4 py-3">{e.classe}</td>
                <td className="px-4 py-3">{e.telephone}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete('eleves', e.id)} className="text-red-500">
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProfesseurs = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">👨‍🏫 Gestion des professeurs</h2>
        <button onClick={() => { setModalType('professeur'); setShowModal(true); }} className="bg-[#0F5DFF] text-white px-4 py-2 rounded-lg text-sm">
          <FontAwesomeIcon icon={faPlus} className="mr-1" /> Nouveau professeur
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs">Nom</th>
              <th className="px-4 py-3 text-left text-xs">Prénom</th>
              <th className="px-4 py-3 text-left text-xs">Spécialité</th>
              <th className="px-4 py-3 text-left text-xs">Téléphone</th>
              <th className="px-4 py-3 text-left text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {professeurs.map(p => (
              <tr key={p.id} className="border-b">
                <td className="px-4 py-3">{p.nom}</td>
                <td className="px-4 py-3">{p.prenom}</td>
                <td className="px-4 py-3">{p.specialite}</td>
                <td className="px-4 py-3">{p.telephone}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete('professeurs', p.id)} className="text-red-500">
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderClasses = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="text-xl font-bold mb-4">🏫 Gestion des classes</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {classes.map(c => (
          <div key={c.id} className="border rounded-xl p-4">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{c.nom}</p>
                <p className="text-xs text-gray-400">{c.niveau_nom}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{c.nb_eleves || 0}</p>
                <p className="text-xs text-gray-400">élèves</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDefault = () => (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="text-xl font-bold mb-4">Module en construction</h2>
      <div className="text-center py-12 text-gray-400">Cette fonctionnalité sera disponible prochainement</div>
    </div>
  );

  const renderContent = () => {
    if (activeMenu === 'dashboard') return renderDashboard();
    if (activeMenu === 'eleves') return renderEleves();
    if (activeMenu === 'professeurs') return renderProfesseurs();
    if (activeMenu === 'classes') return renderClasses();
    return renderDefault();
  };

  if (loading) return <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center"><FontAwesomeIcon icon={faSpinner} className="text-4xl text-[#0F5DFF] animate-spin" /></div>;

  return (
    <div className="flex h-screen bg-[#F5F7FB] font-['Inter'] overflow-hidden">
      {toast.show && <div className={`fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-white text-sm ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'} animate-fade-in`}>{toast.message}</div>}
      {showModal && renderModal()}

      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-[#0A2D63] to-[#0D417E] transition-all duration-300 flex flex-col shadow-xl overflow-y-auto`}>
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg"><FontAwesomeIcon icon={faBookOpen} className="text-[#0A2D63]" /></div>
            {sidebarOpen && <div><div className="text-white font-bold text-lg tracking-wide">EDUAUTO CI</div><div className="text-white/40 text-xs">Système de gestion scolaire</div></div>}
          </div>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-1">
          {menuItems.map((item) => (
            <div key={item.id}>
              <button onClick={() => setActiveMenu(item.id)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition ${activeMenu === item.id ? 'bg-[#0F5DFF] text-white shadow-lg' : 'text-white/70 hover:bg-white/10'}`}>
                <div className="flex items-center space-x-3"><FontAwesomeIcon icon={item.icon} className="w-5 h-5" />{sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}</div>
              </button>
            </div>
          ))}
        </nav>
        <div className="px-3 pb-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <div className="flex items-center justify-between mb-2"><div className="flex items-center space-x-2"><FontAwesomeIcon icon={faCloudArrowUp} className="w-3 h-3 text-white" /><span className="text-white text-xs font-semibold">Mode hors ligne</span></div><div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div></div>
            {sidebarOpen && <><p className="text-white/40 text-xs">Dernière synchro</p><p className="text-white text-sm font-medium">{formatDate(currentDate)} 14:30</p><div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden"><div className="w-3/4 h-full bg-green-400 rounded-full"></div></div></>}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm h-[70px] flex items-center">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-4"><button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg transition"><svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button><h1 className="text-xl font-bold text-gray-800">{menuItems.find(m => m.id === activeMenu)?.label}</h1></div>
            <div className="flex-1 max-w-md mx-8"><div className="relative"><FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" /><input type="text" placeholder="Rechercher..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#0F5DFF] focus:bg-white transition text-sm" /></div></div>
            <div className="flex items-center space-x-4"><button className="relative p-2 hover:bg-gray-100 rounded-full transition"><FontAwesomeIcon icon={faBell} className="text-gray-500 text-lg" /><span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">{notifications}</span></button>
              <div className="relative"><button onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-full transition"><div className="w-9 h-9 bg-gradient-to-br from-[#0F5DFF] to-[#0A2D63] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">MK</div><div className="hidden md:block"><p className="text-sm font-semibold text-gray-800">M. KONÉ</p><p className="text-xs text-gray-500">Directeur</p></div><FontAwesomeIcon icon={faChevronDown} className="text-gray-400 text-xs" /></button>
              {profileMenuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border z-50"><div className="py-2"><button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"><FontAwesomeIcon icon={faUser} className="text-gray-400" /> Mon profil</button><hr className="my-1" /><button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion</button></div></div>)}</div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex justify-between items-end mb-6"><div><h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Bonjour M. Koné 👋</h2><p className="text-gray-400 text-sm mt-1">Voici un aperçu de la situation de votre établissement.</p></div><div className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-sm flex items-center space-x-2 cursor-pointer hover:shadow-md transition"><FontAwesomeIcon icon={faCalendar} className="text-[#0F5DFF] text-sm" /><span className="text-gray-600 text-sm">Aujourd'hui, {formatDate(currentDate)}</span><FontAwesomeIcon icon={faArrowRight} className="text-gray-400 text-xs" /></div></div>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;