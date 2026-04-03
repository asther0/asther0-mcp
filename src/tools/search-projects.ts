import { supabase } from '../supabase.js';
import type { Project } from '../types/database.js';

export interface SearchProjectsParams {
  query?: string;
  category?: 'extensions' | 'ai' | 'fun' | 'iot' | 'web';
  year?: number;
  tech?: string;
  has_achievement?: boolean;
}

export async function searchProjects(params: SearchProjectsParams = {}) {
  const { query, category, year, tech, has_achievement } = params;

  let dbQuery = supabase
    .from('projects')
    .select('*')
    .order('year', { ascending: false });

  // Apply filters
  if (query) {
    dbQuery = dbQuery.or(
      `name.ilike.%${query}%,short_description.ilike.%${query}%,detailed_description.ilike.%${query}%,problem.ilike.%${query}%,solution.ilike.%${query}%`
    );
  }

  if (category) {
    dbQuery = dbQuery.eq('category', category);
  }

  if (year) {
    dbQuery = dbQuery.eq('year', year);
  }

  if (tech) {
    dbQuery = dbQuery.contains('tech_stack', [tech]);
  }

  if (has_achievement) {
    dbQuery = dbQuery.not('achievement', 'is', null);
  }

  const { data, error } = await dbQuery;

  if (error || !data) {
    throw new Error(`Failed to search projects: ${error?.message || 'No data'}`);
  }

  const projects = data as Project[];

  // Return condensed format for search results
  return projects.map(project => ({
    slug: project.slug,
    name: project.name,
    year: project.year,
    category: project.category,
    short_description: project.short_description,
    achievement: project.achievement,
    prize: project.prize,
    stars: project.stars,
  }));
}
