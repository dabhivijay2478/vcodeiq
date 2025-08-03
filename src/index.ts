import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createNodeMiddleware } from '@octokit/webhooks';
import { App } from '@octokit/app';
import { webhookHandler } from './controllers/webhook.ts';
import config from './config';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Initialize GitHub App
const githubApp = new App({
  appId: config.github.appId,
  privateKey: config.github.privateKey,
  webhooks: {
    secret: config.github.webhookSecret
  },
});

// GitHub Webhook endpoint
app.use('/webhook', createNodeMiddleware(githubApp.webhooks, {
  path: '/',
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', app: 'VCodeIQ' });
});

// Initialize PR Controller
import { PRController } from './controllers/pr';
const prController = new PRController(githubApp);

// API endpoints
app.get('/api/pr/:owner/:repo/:pr_number/analyze', 
  prController.analyzePR.bind(prController));

app.post('/api/pr/:owner/:repo/:pr_number/description', 
  prController.generateDescription.bind(prController));

app.get('/api/pr/:owner/:repo/:pr_number/suggestions', 
  prController.getCodeSuggestions.bind(prController));

app.get('/api/repo/:owner/:repo/search', 
  prController.semanticSearch.bind(prController));

// Register webhook handlers
webhookHandler(githubApp);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 VCodeIQ server running on port ${PORT}`);
});