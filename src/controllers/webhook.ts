import { App } from '@octokit/app';
import GitHubService from '../services/github';
import GeminiService from '../services/gemini';
import { formatPRComment, formatReviewComment } from '../utils/helpers';

export function webhookHandler(app: App) {
  const githubService = new GitHubService(app);

  // Handle PR opened event
  app.webhooks.on('pull_request.opened', async ({ octokit, payload }) => {
    console.log('PR opened:', payload.pull_request.number);
    
    try {
      const { repository, pull_request, installation } = payload;
      const owner = repository.owner.login;
      const repo = repository.name;
      
      // Get PR details
      const [prFiles, prCommits] = await Promise.all([
        githubService.getPullRequestFiles(octokit, owner, repo, pull_request.number),
        githubService.getPullRequestCommits(octokit, owner, repo, pull_request.number),
      ]);

      // Extract issue number if linked
      let issueContext = '';
      const issueMatch = pull_request.body?.match(/#(\d+)/);
      if (issueMatch) {
        const issueNumber = parseInt(issueMatch[1]);
        const issue = await githubService.getIssue(octokit, owner, repo, issueNumber);
        if (issue) {
          issueContext = `Issue #${issueNumber}: ${issue.title}\n${issue.body}`;
        }
      }

      // Generate PR description
      const commits = prCommits.map(c => c.commit.message);
      const description = await GeminiService.generatePRDescription(
        pull_request.title,
        commits,
        prFiles,
        issueContext
      );

      // Update PR description
      await githubService.updatePRDescription(
        octokit,
        owner,
        repo,
        pull_request.number,
        description
      );

      // Create initial analysis comment
      const prAnalysis = await GeminiService.analyzePRChanges({
        title: pull_request.title,
        files: prFiles,
        commits: commits,
        issue: issueContext,
      });

      const comment = formatPRComment(prAnalysis);
      await githubService.createPRComment(
        octokit,
        owner,
        repo,
        pull_request.number,
        comment
      );

      // Analyze each file and add inline suggestions
      for (const file of prFiles) {
        if (file.patch) {
          const suggestions = await GeminiService.analyzeCode(
            file.filename,
            file.patch,
            file.raw_url ? await fetch(file.raw_url).then(r => r.text()) : undefined
          );

          for (const suggestion of suggestions) {
            if (suggestion.line) {
              await githubService.createReviewComment(
                octokit,
                owner,
                repo,
                pull_request.number,
                pull_request.head.sha,
                file.filename,
                suggestion.line,
                formatReviewComment(suggestion)
              );
            }
          }
        }
      }

      // Create check run
      await githubService.createCheckRun(
        octokit,
        owner,
        repo,
        'VCodeIQ Analysis',
        pull_request.head.sha,
        'completed',
        'success',
        {
          title: 'VCodeIQ Analysis Complete',
          summary: `Quality Score: ${prAnalysis.quality_score}/10\n\n${prAnalysis.summary}`,
        }
      );

    } catch (error) {
      console.error('Error handling PR opened:', error);
    }
  });

  // Handle PR synchronize (new commits pushed)
  app.webhooks.on('pull_request.synchronize', async ({ octokit, payload }) => {
    console.log('PR synchronized:', payload.pull_request.number);
    
    // Similar logic to PR opened, but focus on the new changes
    // Implementation follows similar pattern as above
  });

  // Handle PR review requested
  app.webhooks.on('pull_request.review_requested', async ({ octokit, payload }) => {
    console.log('Review requested:', payload.pull_request.number);
    
    // Send notification or perform additional analysis
  });
}