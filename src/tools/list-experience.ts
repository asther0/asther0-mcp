import { supabase } from '../supabase.js';
import type { Experience } from '../types/database.js';

export interface ListExperienceParams {
  company?: 'ticketmaster' | 'freelance' | 'all';
  language?: 'en' | 'es';
}

export async function listExperience(params: ListExperienceParams = {}) {
  const { company = 'all', language = 'en' } = params;

  let query = supabase
    .from('experiences')
    .select('*')
    .order('sort_order', { ascending: true });

  // Filter by company if specified
  if (company !== 'all') {
    query = query.ilike('company', `%${company}%`);
  }

  const { data, error } = await query;

  if (error || !data) {
    throw new Error(`Failed to fetch experiences: ${error?.message || 'No data'}`);
  }

  const experiences = data as Experience[];

  // Format response with appropriate language bullets
  return experiences.map(exp => ({
    company: exp.company,
    role: exp.role,
    duration: exp.duration,
    bullets: language === 'es' ? exp.bullets_es : exp.bullets_en,
    tech_stack: exp.tech_stack,
  }));
}
