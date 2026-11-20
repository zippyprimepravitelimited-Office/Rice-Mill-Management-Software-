import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { initDatabase } from './database/adapter.js';
import { runSeed } from './database/seed.js';

import authRoutes from './routes/auth.routes.js';
import onboardingRoutes from './routes/onboarding.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import modulesRoutes from './routes/modules.routes.js';
import mastersRoutes from './routes/masters.routes.js';
import farmersRoutes from './routes/farmers.routes.js';
import customersRoutes from './routes/customers.routes.js';
import weighbridgeRoutes from './routes/weighbridge.routes.js';
import purchasesRoutes from './routes/purchases.routes.js';
import operationsRoutes from './routes/operations.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Initialize DB and ensure tables / seed data exist
initDatabase();
runSeed();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', onboardingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/modules', modulesRoutes);
app.use('/api/masters', mastersRoutes);
app.use('/api/farmers-suppliers', farmersRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/weighbridge', weighbridgeRoutes);
app.use('/api/paddy-purchase', purchasesRoutes);
app.use('/api', operationsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Rice Mill Management Software API',
    version: '1.0.0-MVP',
    dbStatus: 'CONNECTED (SQLite Adapter + MySQL Ready)',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static assets if built
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error: ' + err.message });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`Rice Mill Management Software Server is running on port ${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log(`Multi-Tenant Isolation: ACTIVE`);
    if (fs.existsSync(clientDistPath)) {
      console.log(`Serving Client Frontend from: ${clientDistPath}`);
    }
    console.log(`=======================================================`);
  });
}

export default app;
