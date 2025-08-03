import { PRAnalysis, CodeSuggestion } from '../types';

export function formatPRComment(analysis: PRAnalysis): string {
  const emoji = getQualityEmoji(analysis.quality_score);
  
  let comment = `## 🤖 VCodeIQ Analysis\n\n`;
  comment += `**Quality Score**: ${emoji} ${analysis.quality_score}/10\n\n`;
  comment += `### Summary\n${analysis.summary}\n\n`;
  
  if (analysis.risks.length > 0) {
    comment += `### ⚠️ Potential Risks\n`;
    analysis.risks.forEach(risk => {
      comment += `- ${risk}\n`;
    });
    comment += '\n';
  }
  
  if (analysis.improvements.length > 0) {
    comment += `### 💡 Suggested Improvements\n`;
    analysis.improvements.forEach(improvement => {
      comment += `- ${improvement}\n`;
    });
    comment += '\n';
  }
  
  if (analysis.test_suggestions.length > 0) {
    comment += `### 🧪 Test Recommendations\n`;
    analysis.test_suggestions.forEach(test => {
      comment += `- ${test}\n`;
    });
    comment += '\n';
  }
  
  comment += `---\n`;
  comment += `*Powered by VCodeIQ - Your AI Assistant for Code Reviews*`;
  
  return comment;
}

export function formatReviewComment(suggestion: CodeSuggestion): string {
  const icon = getSuggestionIcon(suggestion.type);
  
  let comment = `${icon} **${suggestion.type.toUpperCase()}**: ${suggestion.message}\n\n`;
  
  if (suggestion.code) {
    comment += `**Suggested change:**\n\`\`\`\n${suggestion.code}\n\`\`\`\n`;
  }
  
  return comment;
}

function getQualityEmoji(score: number): string {
  if (score >= 9) return '🌟';
  if (score >= 7) return '✅';
  if (score >= 5) return '⚡';
  if (score >= 3) return '⚠️';
  return '🔴';
}

function getSuggestionIcon(type: string): string {
  switch (type) {
    case 'error': return '🔴';
    case 'warning': return '⚠️';
    case 'improvement': return '💡';
    default: return '📝';
  }
}

export function parseGitDiff(patch: string): Array<{ line: number; content: string; type: 'add' | 'remove' | 'context' }> {
  const lines = patch.split('\n');
  const changes: Array<{ line: number; content: string; type: 'add' | 'remove' | 'context' }> = [];
  let currentLine = 0;
  
  for (const line of lines) {
    if (line.startsWith('@@')) {
      const match = line.match(/@@ -\d+,?\d* \+(\d+),?\d* @@/);
      if (match) {
        currentLine = parseInt(match[1]) - 1;
      }
    } else if (line.startsWith('+') && !line.startsWith('+++')) {
      currentLine++;
      changes.push({
        line: currentLine,
        content: line.substring(1),
        type: 'add'
      });
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      changes.push({
        line: currentLine,
        content: line.substring(1),
        type: 'remove'
      });
    } else if (!line.startsWith('\\')) {
      currentLine++;
      changes.push({
        line: currentLine,
        content: line,
        type: 'context'
      });
    }
  }
  
  return changes;
}

export function extractIssueNumbers(text: string): number[] {
  const matches = text.match(/#(\d+)/g);
  if (!matches) return [];
  
  return matches.map(match => parseInt(match.substring(1)));
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}