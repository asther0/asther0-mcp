import { supabase } from '../supabase.js';
import type { Achievement } from '../types/database.js';

export interface ListAchievementsParams {
  year?: number;
  language?: 'en' | 'es';
}

export async function listAchievements(params: ListAchievementsParams = {}) {
  const { year, language = 'en' } = params;

  let query = supabase
    .from('achievements')
    .select('*')
    .order('sort_order', { ascending: true });

  // Filter by year if specified
  if (year) {
    query = query.eq('year', year);
  }

  const { data, error } = await query;

  if (error || !data) {
    throw new Error(`Failed to fetch achievements: ${error?.message || 'No data'}`);
  }

  const achievements = data as Achievement[];

  return achievements.map(achievement => ({
    place: achievement.place,
    event: achievement.event,
    year: achievement.year,
    prize: achievement.prize,
    description: language === 'es' ? achievement.description_es : achievement.description_en,
    project_slug: achievement.project_slug,
  }));
}
