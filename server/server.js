const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const { startScheduler, checkAndSendReminders } = require('./services/scheduler'); // 1. Import the scheduler
require('dotenv').config();

const app = express();
if (process.env.VERCEL && process.env.ENABLE_ACCOUNTS !== 'true') {
    app.use('/api', require('./member'));
}

// Reuse the connection across requests handled by a warm function.
let connection;
app.use('/api', async (req, res, next) => {
    if (!process.env.MONGO_URI || (!process.env.JWT_SECRET && req.path !== '/demo')) {
        return res.status(503).json({msg: 'The database is not configured.'});
    }
    try {
        if (!connection) connection = connectDB();
        await connection;
        next();
    } catch {
        connection = undefined;
        res.status(503).json({msg: 'Database temporarily unavailable.'});
    }
});

// Initialize Middleware
app.use(cors());
app.use(express.json());

// The public demo only reads two explicitly marked fictional records.
app.get('/api/demo', async (req, res) => {
    try {
        const db = require('mongoose').connection.db;
        const records = await db.collection('portfolio_samples')
            .find({ _id: { $in: ['demo-a', 'demo-b'] } }, { projection: { _id: 0, label: 1, visits: 1 } })
            .sort({ label: 1 }).limit(2).toArray();
        res.set('Cache-Control', 'no-store').json({ records });
    } catch {
        res.status(503).json({ msg: 'Sample visits unavailable' });
    }
});

if (process.env.VERCEL && process.env.ENABLE_ACCOUNTS !== 'true') {
    app.use('/api', (req, res) => res.status(403).json({msg: 'Accounts are disabled for the public demo.'}));
}

// --- Define All API Routes ---
app.get('/', (req, res) => res.send('NeoVaccineMate API is running...'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/children', require('./routes/children'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/settings', require('./routes/settings'));

const PORT = process.env.PORT || 5000;

app.get('/api/cron/reminders', async (req, res) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== 'Bearer ' + secret) {
        return res.sendStatus(401);
    }
    if (process.env.ENABLE_REMINDERS !== 'true') return res.sendStatus(204);
    await checkAndSendReminders();
    res.sendStatus(204);
});

if (require.main === module && !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log('Server started on port ' + PORT);
        startScheduler();
    });
}

module.exports = app;
