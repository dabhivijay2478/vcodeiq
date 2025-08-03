# 🚀 VCodeIQ - AI Assistant for Pull Requests & Code Documentation

VCodeIQ is an intelligent GitHub-native assistant that uses Google's Gemini AI to enhance your pull request workflow with automated descriptions, code analysis, and intelligent suggestions.

## ✨ Features

- 🤖 **AI-Powered PR Descriptions** - Automatically generate comprehensive PR descriptions
- 📝 **Line-by-Line Code Suggestions** - Get intelligent code improvement suggestions
- 🔍 **Semantic Code Search** - Search your codebase using natural language
- 🧩 **Issue Mapping & Validation** - Validate PR changes against linked issues
- 🌐 **Multi-Language Support** - Works with Python, JavaScript, Java, Go, Rust, C++, and more
- 📊 **Quality Scoring** - Get automated quality assessments for your PRs

## 🛠️ Installation & Setup

### Prerequisites

- Node.js v18+
- GitHub account
- Google Cloud account with Gemini API access

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/vcodeiq-github-app.git
cd vcodeiq-github-app
npm install
```

### 2. Create a GitHub App

1. Go to GitHub Settings → Developer settings → GitHub Apps → New GitHub App
2. Configure with these settings:

   **Basic Information:**
   - GitHub App name: `VCodeIQ`
   - Homepage URL: `https://your-domain.com`
   
   **Webhook:**
   - Webhook URL: `https://your-domain.com/webhook`
   - Webhook secret: Generate a secure secret
   
   **Permissions:**
   - Repository permissions:
     - Contents: Read
     - Issues: Read
     - Metadata: Read
     - Pull requests: Read & Write
     - Checks: Write
   
   **Subscribe to events:**
   - Pull request
   - Pull request review
   - Push

3. Generate a private key and download it

### 3. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key for your `.env` file

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# GitHub App Configuration
GITHUB_APP_ID=your_app_id
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
your_private_key_here
-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=your_webhook_secret
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret

# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key

# Server Configuration
PORT=3000
NODE_ENV=development
APP_URL=https://your-domain.com
```

### 5. Run the Application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

## 📡 API Endpoints

### Analyze Pull Request
```
GET /api/pr/:owner/:repo/:pr_number/analyze?installation_id=123
```

### Generate PR Description
```
POST /api/pr/:owner/:repo/:pr_number/description?installation_id=123&update_pr=true
```

### Get Code Suggestions
```
GET /api/pr/:owner/:repo/:pr_number/suggestions?installation_id=123&file_path=src/index.js
```

### Semantic Search
```
GET /api/repo/:owner/:repo/search?installation_id=123&query=authentication
```

## 🔧 Usage

### Automatic PR Analysis

When a PR is opened, VCodeIQ automatically:
1. Generates a comprehensive description
2. Analyzes code quality
3. Provides inline suggestions
4. Creates a summary comment

### Manual Commands

You can also interact with VCodeIQ through PR comments:

- `/vcodeiq analyze` - Re-analyze the PR
- `/vcodeiq update-description` - Regenerate PR description
- `/vcodeiq suggest [filename]` - Get suggestions for specific files

## 🚀 Deployment

### Deploy to Heroku

```bash
heroku create your-app-name
heroku config:set GITHUB_APP_ID=xxx
heroku config:set GEMINI_API_KEY=xxx
# Set all other environment variables
git push heroku main
```

### Deploy to AWS/GCP/Azure

Use the included Dockerfile:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: support@vcodeiq.com
- 💬 Discord: [Join our community](https://discord.gg/vcodeiq)
- 📚 Documentation: [docs.vcodeiq.com](https://docs.vcodeiq.com)

## 🙏 Acknowledgments

- Google Gemini AI for powering our AI capabilities
- GitHub for the excellent API and app platform
- All our contributors and users

---

Built with ❤️ by the VCodeIQ Team