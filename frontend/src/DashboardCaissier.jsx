import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faMoneyBillWave, faChartLine, faUsers, faExclamationTriangle,
  faSearch, faPrint, faDownload, faEye, faPlus, faTimes,
  faBell, faUserCircle, faCalendar, faArrowRight, faSpinner,
  faSignOutAlt, faUser, faGear, faChevronDown, faFileExcel
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function DashboardCaissier({ user, onLogout, token }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [currentDate] = useState(new Date());
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  const [stats, setStats] = useState({
    encaissementJour: 0,
    encaissementMois: 0,
    impayes: 0,
    totalImpayes: 0
  });
  const [paiements, setPaiements] = useState([]);
  const [frais, setFrais] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEleve, setSelectedEleve] = useState(null);
  const [formData, setFormData] = useState({ frais_id: '', montant: '', mode_paiement: 'mobile_money', reference: '' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  const fetchStats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/caissier/stats', config);
      setStats(res.data);
    } catch (error) {
      console.error('Erreur stats:', error);
    }
  };

  const fetchPaiements = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/caissier/paiements', config);
      setPaiements(res.data);
    } catch (error) {
      console.error('Erreur paiements:', error);
    }
  };

  const fetchFrais = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/caissier/frais', config);
      setFrais(res.data);
    } catch (error) {
      console.error('Erreur frais:', error);
    }
  };

  const searchEleve = async () => {
    if (!searchQuery) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/caissier/eleves/search?q=' + searchQuery, config);
      setSearchResults(res.data);
    } catch (error) {
      console.error('Erreur recherche:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaiement = async () => {
    if (!selectedEleve || !formData.frais_id || !formData.montant) {
      showToast('Veuillez remplir tous les champs', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(API_URL + '/caissier/paiement', {
        eleve_id: selectedEleve.id,
        frais_id: formData.frais_id,
        montant: parseFloat(formData.montant),
        mode_paiement: formData.mode_paiement,
        reference: formData.reference || null
      }, config);
      
      showToast('Paiement enregistré avec succès', 'success');
      setShowModal(false);
      setSelectedEleve(null);
      setFormData({ frais_id: '', montant: '', mode_paiement: 'mobile_money', reference: '' });
      setSearchQuery('');
      setSearchResults([]);
      fetchStats();
      fetchPaiements();
    } catch (error) {
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchPaiements();
    fetchFrais();
  }, []);

  const formatDate = (date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const formatCurrency = (amount) => amount.toLocaleString() + ' FCFA';

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: faChartLine },
    { id: 'encaissements', label: 'Encaissements', icon: faMoneyBillWave },
    { id: 'impayes', label: 'Impayés', icon: faExclamationTriangle }
  ];

  const renderDashboard = () => (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-5 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bonjour {user?.prenom} {user?.nom} 👋</h2>
        <p className="text-gray-500 mt-1">💰 Gestion des encaissements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><p className="text-gray-500 text-sm">Encaissement du jour</p><p className="text-2xl font-bold text-green-600">{formatCurrency(stats.encaissementJour)}</p></div>
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faMoneyBillWave} className="text-green-500" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><p className="text-gray-500 text-sm">Encaissement du mois</p><p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.encaissementMois)}</p></div>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faChartLine} className="text-blue-500" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><p className="text-gray-500 text-sm">Nombre d'impayés</p><p className="text-2xl font-bold text-orange-600">{stats.impayes}</p></div>
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faUsers} className="text-orange-500" /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-start">
            <div><p className="text-gray-500 text-sm">Montant total impayés</p><p className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalImpayes)}</p></div>
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center"><FontAwesomeIcon icon={faExclamationTriangle} className="text-red-500" /></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">💰 Nouvel encaissement</h3>
          <button onClick={() => setShowModal(true)} className="bg-[#0F5DFF] text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2"><FontAwesomeIcon icon={faPlus} /> Encaisser</button>
        </div>
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <input type="text" placeholder="Rechercher un élève (nom, prénom, matricule)" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full px-4 py-2 border rounded-lg pr-10" />
            <button onClick={searchEleve} className="absolute right-2 top-2 text-gray-400"><FontAwesomeIcon icon={faSearch} /></button>
          </div>
        </div>
        {searchResults.length > 0 && (
          <div className="mt-4 border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50"><tr><th className="px-4 py-2 text-left text-xs">Élève</th><th className="px-4 py-2 text-left text-xs">Classe</th><th className="px-4 py-2 text-left text-xs">Matricule</th><th className="px-4 py-2 text-left text-xs">Action</th></tr></thead>
              <tbody>{searchResults.map(e => (<tr key={e.id} className="border-t"><td className="px-4 py-2">{e.nom} {e.prenom}</td><td className="px-4 py-2">{e.classe}</td><td className="px-4 py-2">{e.matricule}</td><td className="px-4 py-2"><button onClick={() => { setSelectedEleve(e); setSearchResults([]); setSearchQuery(''); }} className="text-blue-500">Sélectionner</button></td></tr>))}</tbody>
            </table>
          </div>
        )}
        {selectedEleve && <div className="mt-4 p-3 bg-green-50 rounded-lg"><p className="text-sm">Élève sélectionné : <strong>{selectedEleve.nom} {selectedEleve.prenom}</strong> ({selectedEleve.classe})</p></div>}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Derniers encaissements</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr><th className="px-4 py-3 text-left text-xs">Date</th><th className="px-4 py-3 text-left text-xs">Élève</th><th className="px-4 py-3 text-left text-xs">Classe</th><th className="px-4 py-3 text-left text-xs">Motif</th><th className="px-4 py-3 text-left text-xs">Montant</th><th className="px-4 py-3 text-left text-xs">Mode</th></tr>
            </thead>
            <tbody>
              {paiements.slice(0, 10).map((p, idx) => (<tr key={idx} className="border-t"><td className="px-4 py-3 text-sm">{new Date(p.date_paiement).toLocaleDateString()}</td><td className="px-4 py-3 text-sm">{p.nom} {p.prenom}</td><td className="px-4 py-3 text-sm">{p.classe}</td><td className="px-4 py-3 text-sm">{p.frais_libelle}</td><td className="px-4 py-3 text-sm font-bold text-green-600">{p.montant_paye.toLocaleString()} FCFA</td><td className="px-4 py-3 text-sm">{p.mode_paiement === 'mobile_money' ? '📱 Mobile Money' : p.mode_paiement}</td></tr>))}
              {paiements.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">Aucun encaissement</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">💰 Encaissement</h2><button onClick={() => { setShowModal(false); setSelectedEleve(null); }}><FontAwesomeIcon icon={faTimes} /></button></div>
        {selectedEleve && <div className="mb-4 p-3 bg-gray-50 rounded-lg"><p className="font-medium">{selectedEleve.nom} {selectedEleve.prenom}</p><p className="text-sm text-gray-500">{selectedEleve.classe} - {selectedEleve.matricule}</p><p className="text-sm mt-1">Total dû: <span className="font-bold">{formatCurrency(selectedEleve.total_du || 0)}</span> | Payé: <span className="font-bold text-green-600">{formatCurrency(selectedEleve.total_paye || 0)}</span></p></div>}
        <div className="space-y-3">
          <select value={formData.frais_id} onChange={(e) => setFormData({...formData, frais_id: e.target.value})} className="w-full p-2 border rounded-lg"><option value="">Sélectionner le frais</option>{frais.map(f => <option key={f.id} value={f.id}>{f.libelle} - {f.montant.toLocaleString()} FCFA</option>)}</select>
          <input type="number" placeholder="Montant payé (FCFA)" value={formData.montant} onChange={(e) => setFormData({...formData, montant: e.target.value})} className="w-full p-2 border rounded-lg" />
          <select value={formData.mode_paiement} onChange={(e) => setFormData({...formData, mode_paiement: e.target.value})} className="w-full p-2 border rounded-lg"><option value="mobile_money">📱 Mobile Money</option><option value="especes">💵 Espèces</option><option value="cheque">📝 Chèque</option></select>
          <input type="text" placeholder="Référence transaction (Mobile Money)" value={formData.reference} onChange={(e) => setFormData({...formData, reference: e.target.value})} className="w-full p-2 border rounded-lg" />
          <button onClick={handlePaiement} disabled={loading} className="w-full bg-[#0F5DFF] text-white py-2 rounded-lg">{loading ? 'Enregistrement...' : 'Enregistrer le paiement'}</button>
        </div>
      </div>
    </div>
  );

  const renderDefault = () => (<div className="bg-white rounded-2xl shadow-sm p-5"><h2 className="text-xl font-bold mb-4">{menuItems.find(m => m.id === activeMenu)?.label}</h2><div className="text-center py-12 text-gray-400">Module en construction</div></div>);
  const renderContent = () => { if (activeMenu === 'dashboard') return renderDashboard(); return renderDefault(); };
  if (loading) return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><FontAwesomeIcon icon={faSpinner} className="animate-spin text-3xl text-blue-500" /></div>;

  return (
    <div className="flex h-screen bg-[#F5F7FB] font-['Inter'] overflow-hidden">
      {toast.show && <div className="fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-white text-sm bg-green-500">{toast.message}</div>}
      {showModal && renderModal()}

      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-[#0A2D63] to-[#0D417E] transition-all duration-300 flex flex-col shadow-xl overflow-y-auto`}>
        <div className="px-5 py-6 border-b border-white/10"><div className="flex items-center space-x-3"><div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center"><FontAwesomeIcon icon={faMoneyBillWave} className="text-[#0A2D63]" /></div>{sidebarOpen && <div><div className="text-white font-bold">EDUAUTO CI</div><div className="text-white/40 text-xs">Espace Caissier</div></div>}</div></div>
        <nav className="flex-1 px-3 py-6 space-y-1">{menuItems.map((item) => (<button key={item.id} onClick={() => setActiveMenu(item.id)} className={`w-full flex items-center px-3 py-2.5 rounded-lg transition ${activeMenu === item.id ? 'bg-[#0F5DFF] text-white' : 'text-white/70 hover:bg-white/10'}`}><FontAwesomeIcon icon={item.icon} className="w-5 h-5" />{sidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}</button>))}</nav>
        <div className="px-3 pb-6"><div className="bg-white/10 rounded-xl p-3"><div className="flex justify-between mb-2"><span className="text-white text-xs"><FontAwesomeIcon icon={faCalendar} className="mr-1" />Mode hors ligne</span><div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div></div>{sidebarOpen && <><p className="text-white/40 text-xs">Dernière synchro</p><p className="text-white text-sm">{formatDate(currentDate)} 14:30</p></>}</div></div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-6 py-3 shadow-sm h-[70px] flex items-center">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4"><button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth={2} /></svg></button><h1 className="text-xl font-bold">{menuItems.find(m => m.id === activeMenu)?.label}</h1></div>
            <div className="flex items-center gap-4">
              <button className="relative"><FontAwesomeIcon icon={faBell} className="text-gray-500" /><span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full">2</span></button>
              <div className="relative"><button onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-full transition"><div className="w-9 h-9 bg-gradient-to-br from-[#0F5DFF] to-[#0A2D63] rounded-full flex items-center justify-center text-white">MK</div><div className="hidden md:block"><p className="text-sm font-semibold">{user?.prenom} {user?.nom}</p><p className="text-xs text-gray-500">Caissier</p></div><FontAwesomeIcon icon={faChevronDown} className="text-gray-400 text-xs" /></button>
              {profileMenuOpen && (<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50"><div className="py-2"><button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"><FontAwesomeIcon icon={faUser} className="text-gray-400" /> Mon profil</button><button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion</button></div></div>)}</div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6"><div className="flex justify-between items-end mb-6"><div><h2 className="text-2xl font-bold">{activeMenu === 'dashboard' ? 'Tableau de bord' : menuItems.find(m => m.id === activeMenu)?.label}</h2></div><div className="bg-white border rounded-xl px-4 py-2 flex items-center gap-2"><FontAwesomeIcon icon={faCalendar} className="text-blue-500" /><span className="text-sm">{formatDate(currentDate)}</span></div></div>{renderContent()}</main>
      </div>
    </div>
  );
}

export default DashboardCaissier;