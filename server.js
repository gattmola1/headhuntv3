import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config();
if (fs.existsSync('.env.local')) {
    dotenv.config({ path: '.env.local', override: true });
}

const app = express();
const PORT = 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

const adaptHandler = (handler) => async (req, res) => {
    try {
        await handler(req, res);
    } catch (err) {
        console.error('API Error:', err);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};

// Hybrid Routing for local development

// Standalone Handlers
app.all('/api/apply', async (req, res) => {
    const module = await import('./api/apply.js');
    adaptHandler(module.default)(req, res);
});

app.all(['/api/applications', '/api/applications/:id'], async (req, res) => {
    if (req.params.id) req.query.id = req.params.id;
    const module = await import('./api/applications.js');
    adaptHandler(module.default)(req, res);
});

app.all('/api/admin/resume-link/:path', async (req, res) => {
    req.query.path = req.params.path;
    const module = await import('./api/admin/resume-link/[path].js');
    adaptHandler(module.default)(req, res);
});

// Monolith Router (handles everything else)
app.all('/api/*', async (req, res) => {
    // Some endpoints might already be handled above
    if (res.headersSent) return;

    const module = await import('./api/index.js');
    adaptHandler(module.default)(req, res);
});

app.listen(PORT, () => {
    console.log(`Local API Server (Hybrid) running on http://localhost:${PORT}`);
});
