export interface PRAnalysis {
  summary: string;
  quality_score: number;
  risks: string[];
  improvements: string[];
  test_suggestions: string[];
}

export interface CodeSuggestion {
  line: number;
  type: 'improvement' | 'warning' | 'error';
  message: string;
  code?: string;
}

export interface FileChange {
  filename: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  raw_url?: string;
  blob_url?: string;
}

export interface CommitInfo {
  sha: string;
  message: string;
  author: {
    name: string;
    email: string;
    date: string;
  };
}

export interface IssueContext {
  number: number;
  title: string;
  body: string;
  labels: string[];
  state: 'open' | 'closed';
}

export interface SearchResult {
  file: string;
  line?: number;
  match: string;
  relevance: number;
  context?: string;
}

export interface WebhookPayload {
  action: string;
  pull_request?: any;
  repository: any;
  installation: any;
  sender: any;
}

export interface AppConfig {
  github: {
    appId: string;
    privateKey: string;
    webhookSecret: string;
    clientId: string;
    clientSecret: string;
  };
  gemini: {
    apiKey: string;
    model: string;
    maxTokens: number;
  };
  app: {
    name: string;
    url: string;
    env: string;
  };
  server: {
    port: number;
  };
}