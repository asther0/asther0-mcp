import { supabase } from '../supabase.js';
import type { Project, Experience, Skill } from '../types/database.js';

export interface SearchSimilarParams {
  context: string;
  top_k?: number;
}

interface MatchResult {
  type: 'project' | 'experience' | 'skill';
  title: string;
  match_score: number;
  match_reason: string;
  details: any;
}

// Extract keywords from context (simple tokenization)
function extractKeywords(text: string): string[] {
  const stopwords = new Set([
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
    'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
    'to', 'was', 'will', 'with', 'we', 'you', 'have', 'this', 'can',
  ]);

  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopwords.has(word));
}

// Count keyword matches in text
function countMatches(text: string, keywords: string[]): number {
  const lowerText = text.toLowerCase();
  return keywords.filter(keyword => lowerText.includes(keyword)).length;
}

export async function searchSimilar(params: SearchSimilarParams) {
  const { context, top_k = 5 } = params;
  const keywords = extractKeywords(context);
  const results: MatchResult[] = [];

  // Search in projects
  const { data: projectsData } = await supabase
    .from('projects')
    .select('*');

  if (projectsData) {
    const projects = projectsData as Project[];
    projects.forEach(project => {
      const searchableText = [
        project.name,
        project.short_description,
        project.detailed_description,
        project.problem,
        project.solution,
        ...(project.tech_stack || []),
        ...(project.tags || []),
      ].filter(Boolean).join(' ');

      const matches = countMatches(searchableText, keywords);

      if (matches > 0) {
        // Find which keywords matched
        const matchedKeywords = keywords.filter(kw =>
          searchableText.toLowerCase().includes(kw)
        );

        results.push({
          type: 'project',
          title: project.name,
          match_score: matches,
          match_reason: `Matches keywords: ${matchedKeywords.slice(0, 5).join(', ')}`,
          details: {
            slug: project.slug,
            year: project.year,
            category: project.category,
            short_description: project.short_description,
            tech_stack: project.tech_stack,
            achievement: project.achievement,
          },
        });
      }
    });
  }

  // Search in experiences
  const { data: experiencesData } = await supabase
    .from('experiences')
    .select('*');

  if (experiencesData) {
    const experiences = experiencesData as Experience[];
    experiences.forEach(exp => {
      const searchableText = [
        exp.company,
        exp.role,
        ...(exp.bullets_en || []),
        ...(exp.tech_stack || []),
      ].join(' ');

      const matches = countMatches(searchableText, keywords);

      if (matches > 0) {
        const matchedKeywords = keywords.filter(kw =>
          searchableText.toLowerCase().includes(kw)
        );

        results.push({
          type: 'experience',
          title: `${exp.role} at ${exp.company}`,
          match_score: matches,
          match_reason: `Matches keywords: ${matchedKeywords.slice(0, 5).join(', ')}`,
          details: {
            company: exp.company,
            role: exp.role,
            duration: exp.duration,
            tech_stack: exp.tech_stack,
            key_points: exp.bullets_en?.slice(0, 3),
          },
        });
      }
    });
  }

  // Search in skills
  const { data: skillsData } = await supabase
    .from('skills')
    .select('*');

  if (skillsData) {
    const skills = skillsData as Skill[];
    const matchedSkills = skills.filter(skill =>
      keywords.some(kw => skill.name.toLowerCase().includes(kw))
    );

    if (matchedSkills.length > 0) {
      const skillsByCategory = matchedSkills.reduce((acc, skill) => {
        if (!acc[skill.category]) {
          acc[skill.category] = [];
        }
        acc[skill.category].push({ name: skill.name, level: skill.level });
        return acc;
      }, {} as Record<string, Array<{ name: string; level: string | null }>>);

      Object.entries(skillsByCategory).forEach(([category, categorySkills]) => {
        results.push({
          type: 'skill',
          title: `${category} skills`,
          match_score: categorySkills.length,
          match_reason: `Matched ${categorySkills.length} skills in this category`,
          details: {
            category,
            skills: categorySkills,
          },
        });
      });
    }
  }

  // Sort by match_score and return top_k
  return results
    .sort((a, b) => b.match_score - a.match_score)
    .slice(0, top_k);
}
