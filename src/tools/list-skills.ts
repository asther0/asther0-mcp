import { supabase } from '../supabase.js';
import type { Skill } from '../types/database.js';

export interface ListSkillsParams {
  category?: 'product-management' | 'technical' | 'nocode' | 'design' | 'all';
}

export async function listSkills(params: ListSkillsParams = {}) {
  const { category = 'all' } = params;

  let query = supabase
    .from('skills')
    .select('*')
    .order('category', { ascending: true });

  // Filter by category if specified
  if (category !== 'all') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error || !data) {
    throw new Error(`Failed to fetch skills: ${error?.message || 'No data'}`);
  }

  const skills = data as Skill[];

  // Group skills by category
  const grouped = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push({
      name: skill.name,
      level: skill.level,
    });
    return acc;
  }, {} as Record<string, Array<{ name: string; level: string | null }>>);

  return grouped;
}
