const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

const db = require('./db/mysql_connection');
db.testConnection();

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'EDUAUTO CI API is running' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/eleves', require('./routes/eleves'));
app.use('/api/professeurs', require('./routes/professeurs'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/verification', require('./routes/verification'));
app.use('/api/absences', require('./routes/absences'));
app.use('/api/paiements', require('./routes/paiements'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/exceptions', require('./routes/exceptions'));
app.use('/api/parent', require('./routes/parent'));
app.use('/api/educateur', require('./routes/educateur'));
app.use('/api/professeur', require('./routes/professeur'));
app.use('/api/caissier', require('./routes/caissier'));
app.use('/api/matieres', require('./routes/matieres'));

app.use((req, res) => {
    res.status(404).json({ error: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
    console.log(`🚀 Serveur EDUAUTO CI démarré sur http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});
