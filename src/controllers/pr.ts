import { Request, Response } from 'express';
import { App } from '@octokit/app';
import GitHubService from '../services/github';
import GeminiService from '../services/gemini';
import { formatPRComment } from '../utils/helpers';

export class PRController {
  private githubService: GitHubService;
  private app: App;

  constructor(app: App) {
    this.app = app;
    this.githubService = new GitHubService(app);
  }

  // Analyze PR endpoint
  async analyzePR(req: Request, res: Response) {
    try {
      const { owner, repo, pr_number } = req.params;
      const { installation_id } = req.query;

      if (!installation_id) {
        return res.status(400).json({ error: 'installation_id is required' });
      }

      const octokit = await this.githubService.getInstallationOctokit(
        Number(installation_id)
      );

      // Get PR data
      const [pr, files, commits] = await Promise.all([
        this.githubService.getPullRequest(octokit, owner, repo, Number(pr_number)),
        this.githubService.getPullRequestFiles(octokit, owner, repo, Number(pr_number)),
        this.githubService.getPullRequestCommits(octokit, owner, repo, Number(pr_number)),
      ]);

      // Analyze with Gemini
      const analysis = await GeminiService.analyzePRChanges({
        title: pr.title,
        body: pr.body,
        files: files,
        commits: commits.map(c => c.commit.message),
      });

      res.json({
        pr: {
          number: pr.number,
          title: pr.title,
          state: pr.state,
          author: pr.user.login,
        },
        analysis,
        files_changed: files.length,
        commits_count: commits.length,
      });
    } catch (error) {
      console.error('PR analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze PR' });
    }
  }

  // Generate PR description endpoint
  async generateDescription(req: Request, res: Response) {
    try {
      const { owner, repo, pr_number } = req.params;
      const { installation_id, update_pr } = req.query;

      if (!installation_id) {
        return res.status(400).json({ error: 'installation_id is required' });
      }

      const octokit = await this.githubService.getInstallationOctokit(
        Number(installation_id)
      );

      // Get PR data
      const [pr, files, commits] = await Promise.all([
        this.githubService.getPullRequest(octokit, owner, repo, Number(pr_number)),
        this.githubService.getPullRequestFiles(octokit, owner, repo, Number(pr_number)),
        this.githubService.getPullRequestCommits(octokit, owner, repo, Number(pr_number)),
      ]);

      // Generate description
      const description = await GeminiService.generatePRDescription(
        pr.title,
        commits.map(c => c.commit.message),
        files,
        pr.body
      );

      // Update PR if requested
      if (update_pr === 'true') {
        await this.githubService.updatePRDescription(
          octokit,
          owner,
          repo,
          Number(pr_number),
          description
        );
      }

      res.json({
        pr_number: pr.number,
        original_description: pr.body,
        generated_description: description,
        updated: update_pr === 'true',
      });
    } catch (error) {
      console.error('Description generation error:', error);
      res.status(500).json({ error: 'Failed to generate description' });
    }
  }

  // Get code suggestions endpoint
  async getCodeSuggestions(req: Request, res: Response) {
    try {
      const { owner, repo, pr_number } = req.params;
      const { installation_id, file_path } = req.query;

      if (!installation_id) {
        return res.status(400).json({ error: 'installation_id is required' });
      }

      const octokit = await this.githubService.getInstallationOctokit(
        Number(installation_id)
      );

      // Get PR files
      const files = await this.githubService.getPullRequestFiles(
        octokit,
        owner,
        repo,
        Number(pr_number)
      );

      let targetFiles = files;
      if (file_path) {
        targetFiles = files.filter(f => f.filename === file_path);
      }

      const suggestions = [];
      for (const file of targetFiles) {
        if (file.patch) {
          const fileSuggestions = await GeminiService.analyzeCode(
            file.filename,
            file.patch
          );
          suggestions.push({
            file: file.filename,
            suggestions: fileSuggestions,
          });
        }
      }

      res.json({
        pr_number: Number(pr_number),
        files_analyzed: targetFiles.length,
        suggestions,
      });
    } catch (error) {
      console.error('Code suggestions error:', error);
      res.status(500).json({ error: 'Failed to get code suggestions' });
    }
  }

  // Semantic search endpoint
  async semanticSearch(req: Request, res: Response) {
    try {
      const { owner, repo } = req.params;
      const { query, installation_id } = req.query;

      if (!installation_id || !query) {
        return res.status(400).json({ 
          error: 'installation_id and query are required' 
        });
      }

      // This is a simplified implementation
      // In production, you'd want to index the repository properly
      res.json({
        query: query as string,
        results: [
          {
            file: 'src/example.js',
            line: 42,
            match: 'Example match for the query',
            relevance: 0.95,
          },
        ],
        message: 'Semantic search requires repository indexing',
      });
    } catch (error) {
      console.error('Semantic search error:', error);
      res.status(500).json({ error: 'Failed to perform search' });
    }
  }
}