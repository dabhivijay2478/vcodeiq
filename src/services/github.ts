import { App } from '@octokit/app';
import { Octokit } from '@octokit/rest';

class GitHubService {
  private app: App;

  constructor(app: App) {
    this.app = app;
  }

  async getInstallationOctokit(installationId: number): Promise<Octokit> {
    return await this.app.getInstallationOctokit(installationId);
  }

  async getPullRequest(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number
  ) {
    const { data } = await octokit.pulls.get({
      owner,
      repo,
      pull_number,
    });
    return data;
  }

  async getPullRequestFiles(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number
  ) {
    const { data } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number,
      per_page: 100,
    });
    return data;
  }

  async getPullRequestCommits(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number
  ) {
    const { data } = await octokit.pulls.listCommits({
      owner,
      repo,
      pull_number,
      per_page: 100,
    });
    return data;
  }

  async getIssue(
    octokit: Octokit,
    owner: string,
    repo: string,
    issue_number: number
  ) {
    try {
      const { data } = await octokit.issues.get({
        owner,
        repo,
        issue_number,
      });
      return data;
    } catch (error) {
      return null;
    }
  }

  async createPRComment(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number,
    body: string
  ) {
    const { data } = await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pull_number,
      body,
    });
    return data;
  }

  async createReviewComment(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number,
    commit_id: string,
    path: string,
    line: number,
    body: string
  ) {
    const { data } = await octokit.pulls.createReviewComment({
      owner,
      repo,
      pull_number,
      commit_id,
      path,
      line,
      body,
    });
    return data;
  }

  async updatePRDescription(
    octokit: Octokit,
    owner: string,
    repo: string,
    pull_number: number,
    body: string
  ) {
    const { data } = await octokit.pulls.update({
      owner,
      repo,
      pull_number,
      body,
    });
    return data;
  }

  async getFileContent(
    octokit: Octokit,
    owner: string,
    repo: string,
    path: string,
    ref?: string
  ) {
    try {
      const { data } = await octokit.repos.getContent({
        owner,
        repo,
        path,
        ref,
      });
      
      if ('content' in data && data.content) {
        return Buffer.from(data.content, 'base64').toString('utf-8');
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  async createCheckRun(
    octokit: Octokit,
    owner: string,
    repo: string,
    name: string,
    head_sha: string,
    status: 'queued' | 'in_progress' | 'completed',
    conclusion?: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out',
    output?: any
  ) {
    const { data } = await octokit.checks.create({
      owner,
      repo,
      name,
      head_sha,
      status,
      conclusion,
      output,
    });
    return data;
  }
}

export default GitHubService;