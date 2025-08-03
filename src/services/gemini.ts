import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config';
import { PRAnalysis, CodeSuggestion } from '../types';

class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: config.gemini.model });
  }

  async generatePRDescription(
    title: string,
    commits: string[],
    changedFiles: any[],
    issueContext?: string
  ): Promise<string> {
    const prompt = `
    As VCodeIQ, an AI assistant for pull requests, generate a comprehensive PR description based on:
    
    PR Title: ${title}
    
    Commits:
    ${commits.join('\n')}
    
    Changed Files Summary:
    ${changedFiles.map(f => `- ${f.filename}: +${f.additions} -${f.deletions}`).join('\n')}
    
    ${issueContext ? `Related Issue Context: ${issueContext}` : ''}
    
    Generate a PR description with:
    1. **Summary** - Brief overview of changes
    2. **What Changed** - Detailed list of modifications
    3. **Why** - Motivation and context
    4. **Impact** - Potential effects on the codebase
    5. **Testing** - Suggested test scenarios
    
    Format in clean Markdown.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to generate PR description');
    }
  }

  async analyzeCode(
    filename: string,
    patch: string,
    fullContent?: string
  ): Promise<CodeSuggestion[]> {
    const prompt = `
    As VCodeIQ, analyze this code change and provide specific, actionable suggestions:
    
    File: ${filename}
    
    Diff/Patch:
    ${patch}
    
    ${fullContent ? `Full File Content:\n${fullContent}` : ''}
    
    Provide suggestions for:
    1. Code quality improvements
    2. Performance optimizations
    3. Security concerns
    4. Best practices
    5. Potential bugs
    6. Missing test cases
    
    Format as JSON array of suggestions:
    [
      {
        "line": <line_number>,
        "type": "improvement|warning|error",
        "message": "suggestion text",
        "code": "optional code example"
      }
    ]
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return [];
    } catch (error) {
      console.error('Code analysis error:', error);
      return [];
    }
  }

  async analyzePRChanges(prData: any): Promise<PRAnalysis> {
    const prompt = `
    Analyze this pull request comprehensively:
    
    ${JSON.stringify(prData, null, 2)}
    
    Provide analysis including:
    1. Overall code quality assessment
    2. Potential risks or concerns
    3. Alignment with stated objectives
    4. Suggestions for improvement
    5. Test coverage recommendations
    
    Format as JSON with structure:
    {
      "summary": "overall assessment",
      "quality_score": 1-10,
      "risks": ["risk1", "risk2"],
      "improvements": ["improvement1", "improvement2"],
      "test_suggestions": ["test1", "test2"]
    }
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        summary: text,
        quality_score: 0,
        risks: [],
        improvements: [],
        test_suggestions: []
      };
    } catch (error) {
      console.error('PR analysis error:', error);
      throw new Error('Failed to analyze PR');
    }
  }

  async semanticSearch(query: string, codebase: any[]): Promise<any[]> {
    const prompt = `
    Search query: "${query}"
    
    Search through this codebase and find relevant matches:
    ${JSON.stringify(codebase.slice(0, 10), null, 2)}
    
    Return the most relevant files/functions that match the search intent.
    Consider semantic meaning, not just keyword matching.
    
    Format as JSON array of matches with relevance scores.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return JSON.parse(response.text());
    } catch (error) {
      console.error('Semantic search error:', error);
      return [];
    }
  }
}

export default new GeminiService();