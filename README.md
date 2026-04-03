# Jhomar Portfolio MCP Server

An MCP (Model Context Protocol) server that exposes Jhomar Astuyauri's professional portfolio, projects, experience, and skills as tools that Claude can query in real-time from Supabase.

This allows you to ask questions like:
- "What projects do I have that match this job description?"
- "Generate a pitch for why I'm a good fit for this role"
- "Show me all my IoT projects"
- "What are my statistics?"

And Claude will query your actual, up-to-date data from Supabase to answer.

## Why This Exists

**One source of truth:** Your portfolio data lives in Supabase. Both your portfolio website (with RAG chat) and this MCP server read from the same database. Update once in Supabase Dashboard → instantly reflected everywhere.

**No more hardcoded data:** Previously, updating your portfolio meant editing JSON files, rebuilding, and redeploying. Now you edit a row in Supabase and the MCP reads fresh data every time.

## Architecture

```
Supabase (PostgreSQL)
    ↓
  [Tables: projects, experiences, skills, profile, etc.]
    ↓
MCP Server (8 tools)
    ↓
Claude Code / Claude Desktop
    ↓
You ask questions → Claude queries your real data
```

## Available Tools

### 1. `get_profile`
Get complete professional profile including bio, contact info, languages, education, certifications.

**Parameters:** None

**Example:**
```
You: "Show me my profile"
Claude calls: get_profile()
```

---

### 2. `list_experience`
List work experience with optional filters.

**Parameters:**
- `company` (optional): `"ticketmaster"` | `"freelance"` | `"all"` (default: all)
- `language` (optional): `"en"` | `"es"` (default: en)

**Example:**
```
You: "Show my Ticketmaster experience in Spanish"
Claude calls: list_experience({ company: "ticketmaster", language: "es" })
```

---

### 3. `list_skills`
List skills grouped by category.

**Parameters:**
- `category` (optional): `"product-management"` | `"technical"` | `"nocode"` | `"design"` | `"all"` (default: all)

**Example:**
```
You: "What are my technical skills?"
Claude calls: list_skills({ category: "technical" })
```

---

### 4. `list_achievements`
List hackathon wins and awards.

**Parameters:**
- `year` (optional): Filter by year
- `language` (optional): `"en"` | `"es"` (default: en)

**Example:**
```
You: "Show my 2022 hackathon wins"
Claude calls: list_achievements({ year: 2022 })
```

---

### 5. `search_projects`
Search projects with multiple filters.

**Parameters:**
- `query` (optional): Search text (searches name, description, problem, solution)
- `category` (optional): `"extensions"` | `"ai"` | `"fun"` | `"iot"` | `"web"`
- `year` (optional): Filter by year
- `tech` (optional): Filter by technology
- `has_achievement` (optional): Only projects with hackathon wins

**Examples:**
```
You: "Show IoT projects"
Claude calls: search_projects({ category: "iot" })

You: "Find projects using Python"
Claude calls: search_projects({ tech: "Python" })

You: "Show me all award-winning projects"
Claude calls: search_projects({ has_achievement: true })
```

---

### 6. `get_project`
Get complete details of a specific project.

**Parameters:**
- `slug` (required): Project identifier (e.g., `"tollkit"`, `"ishelter"`)

**Example:**
```
You: "Tell me about Tollkit"
Claude calls: get_project({ slug: "tollkit" })
```

---

### 7. `get_stats`
Get portfolio statistics and analytics.

**Parameters:** None

**Returns:**
- Total projects, hackathon wins, prize money (USD)
- Years of experience
- Projects by category and year
- Top 10 most used technologies

**Example:**
```
You: "Give me my portfolio stats"
Claude calls: get_stats()
```

---

### 8. `search_similar` ⭐ **MOST POWERFUL**
Given a context (like a job description), find the most relevant projects, experiences, and skills that match.

**Parameters:**
- `context` (required): Text to match against (job description, project brief, etc.)
- `top_k` (optional): Number of results to return (default: 5)

**How it works:** Extracts keywords from your context, searches all projects/experience/skills, ranks by keyword matches, explains why each matched.

**Example:**
```
You: "Here's a job description for an AI Product Manager role at a fintech... [paste JD]"
Claude calls: search_similar({ context: "the full JD text" })
Returns: Ranked list of relevant projects (e.g., Cajero Yape for fintech, AI tools experience from Ticketmaster), with match scores and reasons
```

---

## Installation

### Option 1: Install from GitHub (Recommended)

```bash
npx github:asther0/jhomar-mcp
```

### Option 2: Local Development

```bash
# Clone the repo
git clone https://github.com/asther0/jhomar-mcp.git
cd jhomar-mcp

# Install dependencies
npm install

# Build
npm run build

# The compiled code is now in ./dist
```

---

## Configuration

### 1. Get Supabase Credentials

You need two environment variables from your Supabase project:
- `SUPABASE_URL`: Your project URL (e.g., `https://xxx.supabase.co`)
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key (found in Project Settings → API)

These are the same credentials used by the `personal-portfolio` project.

### 2. Configure Claude Desktop / Claude Code

Add this to your MCP config file:

**For Claude Desktop:**
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

**For Claude Code:**
- Location varies, use `/mcp config` command

**Config (if using npx from GitHub):**
```json
{
  "mcpServers": {
    "jhomar-portfolio": {
      "command": "npx",
      "args": ["github:asther0/jhomar-mcp"],
      "env": {
        "SUPABASE_URL": "https://your-project.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "your-service-role-key-here"
      }
    }
  }
}
```

**Config (if using local build):**
```json
{
  "mcpServers": {
    "jhomar-portfolio": {
      "command": "node",
      "args": ["/absolute/path/to/jhomar-mcp/dist/index.js"],
      "env": {
        "SUPABASE_URL": "https://your-project.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "your-service-role-key-here"
      }
    }
  }
}
```

### 3. Restart Claude

After updating the config, restart Claude Desktop or reload Claude Code.

---

## Usage Examples

Once connected, you can ask Claude:

### Career & Applications
- "What projects do I have related to fintech?"
- "Here's a job description [paste], show me what's relevant from my background"
- "Generate a 3-sentence pitch for why I'm qualified for this role"
- "What experience do I have with product management?"

### Portfolio Exploration
- "Show me all my hackathon wins"
- "What's my most impressive project?"
- "List my AI-related work"
- "What technologies have I used the most?"

### Stats & Analytics
- "Give me my portfolio statistics"
- "How many projects have I built?"
- "What's my total prize money from hackathons?"

### Deep Dives
- "Tell me everything about the Tollkit project"
- "What did I do at Ticketmaster?"
- "Show my technical skills breakdown"

---

## Tech Stack

- **Language:** TypeScript
- **MCP SDK:** `@modelcontextprotocol/sdk`
- **Database:** Supabase (PostgreSQL)
- **Runtime:** Node.js
- **Data Source:** Same Supabase instance as `personal-portfolio`

---

## Data Structure

The MCP reads from these Supabase tables (already populated):
- `profile` – Personal info, contact, bio, languages
- `experiences` – Work history with Ticketmaster and Freelance/26 Labs
- `projects` – 19 projects with full details, tech stacks, awards
- `skills` – Skills categorized by type and proficiency level
- `education` – Academic background
- `certifications` – Professional certifications
- `achievements` – Hackathon wins and awards

**All data is fetched in real-time** – no hardcoded values. Update Supabase → MCP reflects instantly.

---

## How `search_similar` Works (The Smart Tool)

This is the most valuable tool for job applications and opportunity matching.

**Algorithm:**
1. **Extract keywords** from your context (job description, brief, etc.)
   - Tokenizes, removes stopwords, filters short words
2. **Search everywhere:**
   - Projects: name, description, problem, solution, tech stack, tags
   - Experiences: company, role, bullet points, tech stack
   - Skills: skill names
3. **Count matches** for each item
4. **Rank by relevance** (items with most keyword matches rank highest)
5. **Explain why** each item matched (shows which keywords were found)
6. **Return top K** results

**Note:** This is keyword-based matching, not semantic search (no embeddings). For semantic search, use the RAG chat on the portfolio website. This MCP is optimized for structured, queryable data.

---

## Development

```bash
# Install dependencies
npm install

# Run in dev mode (auto-reload)
npm run dev

# Build for production
npm run build

# Run built version
npm start
```

---

## Publishing to GitHub

```bash
git init
git add .
git commit -m "init: MCP server for Jhomar portfolio"
git branch -M main
git remote add origin https://github.com/asther0/jhomar-mcp.git
git push -u origin main
```

Then users can install with:
```bash
npx github:asther0/jhomar-mcp
```

---

## Roadmap

Future enhancements:
- [ ] Add semantic search using embeddings (like the portfolio chat)
- [ ] Cache frequently accessed data to reduce Supabase queries
- [ ] Add tool for comparing two projects side-by-side
- [ ] Add tool for generating custom CV sections based on job requirements
- [ ] Add support for uploading new projects via MCP

---

## License

MIT

---

## Author

**Jhomar Astuyauri**
- Portfolio: [jhomar.dev](https://www.jhomar.dev)
- GitHub: [@asther0](https://github.com/asther0)
- LinkedIn: [Jhomar Astuyauri](https://www.linkedin.com/in/jhomar-astuyauri)

---

## Support

If you encounter issues:
1. Check that your Supabase credentials are correct
2. Verify the MCP server is listed in Claude's settings
3. Check Claude's error logs
4. Open an issue on GitHub

---

**Remember:** This MCP shares the same Supabase database as your portfolio website. One source of truth, multiple interfaces. Update once, reflect everywhere.
