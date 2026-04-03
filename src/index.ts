#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

// Import tools
import { getProfile } from './tools/get-profile.js';
import { listExperience, ListExperienceParams } from './tools/list-experience.js';
import { listSkills, ListSkillsParams } from './tools/list-skills.js';
import { listAchievements, ListAchievementsParams } from './tools/list-achievements.js';
import { searchProjects, SearchProjectsParams } from './tools/search-projects.js';
import { getProject } from './tools/get-project.js';
import { getStats } from './tools/get-stats.js';
import { searchSimilar, SearchSimilarParams } from './tools/search-similar.js';

// Define tools
const TOOLS: Tool[] = [
  {
    name: 'get_profile',
    description: 'Get Jhomar\'s complete professional profile including personal info, contact details, bio, languages, education, and certifications.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'list_experience',
    description: 'List professional work experience with option to filter by company (Ticketmaster, Freelance) and language (en/es).',
    inputSchema: {
      type: 'object',
      properties: {
        company: {
          type: 'string',
          enum: ['ticketmaster', 'freelance', 'all'],
          description: 'Filter by company. Default: all',
        },
        language: {
          type: 'string',
          enum: ['en', 'es'],
          description: 'Language for bullet points. Default: en',
        },
      },
    },
  },
  {
    name: 'list_skills',
    description: 'List skills grouped by category (product-management, technical, nocode, design).',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['product-management', 'technical', 'nocode', 'design', 'all'],
          description: 'Filter by category. Default: all',
        },
      },
    },
  },
  {
    name: 'list_achievements',
    description: 'List hackathon wins and awards with option to filter by year.',
    inputSchema: {
      type: 'object',
      properties: {
        year: {
          type: 'number',
          description: 'Filter by year (optional)',
        },
        language: {
          type: 'string',
          enum: ['en', 'es'],
          description: 'Language for descriptions. Default: en',
        },
      },
    },
  },
  {
    name: 'search_projects',
    description: 'Search projects by keyword, category, year, tech stack, or filter by achievements.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search text (searches in name, description, problem, solution)',
        },
        category: {
          type: 'string',
          enum: ['extensions', 'ai', 'fun', 'iot', 'web'],
          description: 'Filter by category',
        },
        year: {
          type: 'number',
          description: 'Filter by year',
        },
        tech: {
          type: 'string',
          description: 'Filter by technology in tech stack',
        },
        has_achievement: {
          type: 'boolean',
          description: 'Only show projects with hackathon wins',
        },
      },
    },
  },
  {
    name: 'get_project',
    description: 'Get complete details of a specific project by slug (e.g., "tollkit", "ishelter").',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: 'Project slug identifier',
        },
      },
      required: ['slug'],
    },
  },
  {
    name: 'get_stats',
    description: 'Get portfolio statistics: total projects, hackathon wins, prize money, years of experience, projects by category/year, top technologies.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'search_similar',
    description: 'MOST POWERFUL TOOL: Given a context (job description, project brief, etc.), find the most relevant projects, experiences, and skills that match. Uses keyword matching to rank results.',
    inputSchema: {
      type: 'object',
      properties: {
        context: {
          type: 'string',
          description: 'The context to match against (e.g., a job description, project brief)',
        },
        top_k: {
          type: 'number',
          description: 'Number of top matches to return. Default: 5',
        },
      },
      required: ['context'],
    },
  },
];

// Create server
const server = new Server(
  {
    name: 'jhomar-portfolio',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handler for listing tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// Handler for calling tools
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    switch (name) {
      case 'get_profile': {
        const result = await getProfile();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'list_experience': {
        const result = await listExperience(args as ListExperienceParams);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'list_skills': {
        const result = await listSkills(args as ListSkillsParams);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'list_achievements': {
        const result = await listAchievements(args as ListAchievementsParams);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'search_projects': {
        const result = await searchProjects(args as SearchProjectsParams);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'get_project': {
        const { slug } = args as { slug: string };
        const result = await getProject(slug);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'get_stats': {
        const result = await getStats();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'search_similar': {
        if (!args || typeof args !== 'object' || !('context' in args)) {
          throw new Error('search_similar requires a context parameter');
        }
        const result = await searchSimilar(args as unknown as SearchSimilarParams);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Jhomar Portfolio MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
