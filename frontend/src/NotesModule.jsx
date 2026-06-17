import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSave, faSpinner, faCheckCircle, faExclamationTriangle, 
  faChartLine, faFilePdf, faEye, faDownload, faArrowLeft,
  faGraduationCap, faTrophy, faMedal, faStar
} from '@fortawesome/free-solid-svg-icons';

const API_URL = 'http://localhost:3000/api';

function NotesModule({ token }) {
  const [loading, setLoading] = useState(false);
  const [matieres, setMatieres] = useState([]);
  const [types, setTypes] = useState([]);
  const [classes, setClasses] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [selectedClasse, setSelectedClasse] = useState('');
  const [selectedMatiere, setSelectedMatiere] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedTrimestre, setSelectedTrimestre] = useState('1');
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState([]);

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  useEffect(() => {
    fetchMatieres();
    fetchTypes();
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClasse) {
      fetchEleves();
    }
  }, [selectedClasse]);

  const fetchMatieres = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/notes/matieres', config);
      setMatieres(res.data);
    } catch (error) {
      console.error('Erreur matières');
    }
  };

  const fetchTypes = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/notes/types', config);
      setTypes(res.data);
    } catch (error) {
      console.error('Erreur types');
    }
  };

  const fetchClasses = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/professeur/classes', config);
      setClasses(res.data);
    } catch (error) {
      console.error('Erreur classes');
    }
  };

  const fetchEleves = async () => {
    if (!selectedClasse) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/professeur/eleves/' + selectedClasse, config);
      setEleves(res.data);
      const notesObj = {};
      res.data.forEach(e => { notesObj[e.id] = ''; });
      setNotes(notesObj);
    } catch (error) {
      console.error('Erreur chargement élèves');
    } finally {
      setLoading(false);
    }
  };

  const handleNoteChange = (eleveId, value) => {
    if (value < 0) value = 0;
    if (value > 20) value = 20;
    setNotes(prev => ({ ...prev, [eleveId]: value }));
  };

  const saveNote = async (eleveId) => {
    if (!selectedMatiere || !selectedType) {
      showMessage('Sélectionnez une matière et un type', 'error');
      return;
    }

    const valeur = notes[eleveId];
    if (!valeur || valeur === '') {
      showMessage('Veuillez saisir une note', 'error');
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
      showMessage('Note enregistrée', 'success');
      setNotes(prev => ({ ...prev, [eleveId]: '' }));
    } catch (error) {
      showMessage('Erreur', 'error');
    } finally {
      setLoading(false);
    }
  };

  const saveAllNotes = async () => {
    if (!selectedMatiere || !selectedType) {
      showMessage('Sélectionnez une matière et un type', 'error');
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
          console.error('Erreur');
        }
      }
    }
    
    showMessage(`${successCount} note(s) enregistrée(s)`, 'success');
    setLoading(false);
  };

  const handleViewStats = async () => {
    if (!selectedClasse) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(API_URL + '/notes/classe/' + selectedClasse + '/' + selectedTrimestre, config);
      setStats(res.data);
      setShowStats(true);
    } catch (error) {
      console.error('Erreur stats');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBulletin = async (eleveId, nom, prenom) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` }, responseType: 'blob' };
      const response = await axios.get(`${API_URL}/notes/bulletin/${eleveId}/${selectedTrimestre}`, config);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bulletin_${nom}_${prenom}_T${selectedTrimestre}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      showMessage('Bulletin généré', 'success');
    } catch (error) {
      console.error('Erreur bulletin:', error);
      showMessage('Erreur lors de la génération', 'error');
    }
  };

  const getMedalIcon = (rang) => {
    if (rang === 1) return <FontAwesomeIcon icon={faTrophy} className="text-yellow-500" />;
    if (rang === 2) return <FontAwesomeIcon icon={faMedal} className="text-gray-400" />;
    if (rang === 3) return <FontAwesomeIcon icon={faMedal} className="text-amber-700" />;
    return null;
  };

  if (showStats) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">🏆 Classement de la classe</h2>
            <p className="text-sm text-gray-500 mt-1">Trimestre {selectedTrimestre}</p>
          </div>
          <button onClick={() => setShowStats(false)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition">
            <FontAwesomeIcon icon={faArrowLeft} /> Retour
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Rang</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Élève</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Classe</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">Moyenne</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">Appréciation</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s, idx) => {
                const rang = idx + 1;
                let bgColor = '';
                let textColor = '';
                let appreciation = '';
                
                if (s.moyenne >= 16) {
                  bgColor = 'bg-green-50';
                  textColor = 'text-green-600';
                  appreciation = '🌟 Excellent';
                } else if (s.moyenne >= 14) {
                  bgColor = 'bg-blue-50';
                  textColor = 'text-blue-600';
                  appreciation = '👏 Très bien';
                } else if (s.moyenne >= 12) {
                  bgColor = 'bg-teal-50';
                  textColor = 'text-teal-600';
                  appreciation = '👍 Bien';
                } else if (s.moyenne >= 10) {
                  bgColor = 'bg-yellow-50';
                  textColor = 'text-yellow-600';
                  appreciation = '📚 Assez bien';
                } else {
                  bgColor = 'bg-red-50';
                  textColor = 'text-red-600';
                  appreciation = '📖 À renforcer';
                }

                return (
                  <tr key={s.id} className={`${bgColor} border-b border-gray-100 hover:shadow-sm transition`}>
                    <td className="px-6 py-4 text-left font-bold text-lg">
                      <div className="flex items-center gap-2">
                        {getMedalIcon(rang)}
                        <span className={rang <= 3 ? 'font-extrabold' : ''}>{rang}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800">{s.nom}</td>
                    <td className="px-6 py-4 text-gray-500">{s.classe}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xl font-bold ${textColor}`}>
                        {s.moyenne}/20
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-sm font-medium ${textColor}`}>
                        {appreciation}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {stats.length > 0 && (
          <div className="mt-6 p-4 bg-gray-50 rounded-xl text-center text-sm text-gray-500">
            📊 {stats.length} élèves dans la classe - Moyenne générale : {(stats.reduce((acc, s) => acc + parseFloat(s.moyenne), 0) / stats.length).toFixed(2)}/20
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <FontAwesomeIcon icon={faGraduationCap} className="text-blue-600 text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">📝 Saisie des notes</h2>
          <p className="text-sm text-gray-500">Enregistrez les notes de vos élèves</p>
        </div>
      </div>
      
      {message.text && (
        <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          <FontAwesomeIcon icon={message.type === 'success' ? faCheckCircle : faExclamationTriangle} className="text-xl" />
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
        <select value={selectedTrimestre} onChange={(e) => setSelectedTrimestre(e.target.value)} className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50">
          <option value="1">📅 1er Trimestre</option>
          <option value="2">📅 2ème Trimestre</option>
          <option value="3">📅 3ème Trimestre</option>
        </select>
        <select value={selectedClasse} onChange={(e) => setSelectedClasse(e.target.value)} className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50">
          <option value="">🏫 Sélectionner une classe</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <select value={selectedMatiere} onChange={(e) => setSelectedMatiere(e.target.value)} className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50">
          <option value="">📖 Sélectionner une matière</option>
          {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
        </select>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50">
          <option value="">📝 Type d'évaluation</option>
          {types.map(t => <option key={t.id} value={t.id}>{t.nom} (T{t.trimestre})</option>)}
        </select>
        <button onClick={saveAllNotes} disabled={loading} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-all">
          <FontAwesomeIcon icon={faSave} /> Enregistrer tout
        </button>
      </div>

      <div className="flex gap-3 mb-6">
        <button onClick={handleViewStats} className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 hover:shadow-lg transition-all">
          <FontAwesomeIcon icon={faChartLine} /> Voir classement
        </button>
        <div className="text-sm text-gray-400 flex items-center">
          <FontAwesomeIcon icon={faFilePdf} className="mr-2 text-red-500" />
          Cliquez sur 📄 pour générer le bulletin
        </div>
      </div>

      {selectedClasse && selectedMatiere && selectedType && (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">👤 Élève</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">📊 Note /20</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">⚡ Action</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">📄 Bulletin</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map(e => (
                <tr key={e.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 font-medium text-gray-800">{e.nom} {e.prenom}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <input 
                        type="number" 
                        step="0.5" 
                        min="0" 
                        max="20" 
                        value={notes[e.id] || ''} 
                        onChange={(ev) => handleNoteChange(e.id, ev.target.value)} 
                        className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 hover:bg-white transition"
                        placeholder="0-20" 
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <button onClick={() => saveNote(e.id)} disabled={loading} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-xl text-sm flex items-center gap-1.5 transition disabled:opacity-50">
                        <FontAwesomeIcon icon={faSave} className="text-xs" /> Enregistrer
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <button 
                        onClick={() => handleGenerateBulletin(e.id, e.nom, e.prenom)} 
                        className="text-red-500 hover:text-red-700 hover:scale-110 transition-all p-2 rounded-full hover:bg-red-50"
                        title="Télécharger le bulletin PDF"
                      >
                        <FontAwesomeIcon icon={faFilePdf} className="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {eleves.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                    <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                    Aucun élève dans cette classe
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default NotesModule;