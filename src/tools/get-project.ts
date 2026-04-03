import { supabase } from '../supabase.js';
import type { Project } from '../types/database.js';

export async function getProject(slug: string) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !data) {
    throw new Error(`Failed to fetch project or project not found: ${slug}`);
  }

  const project = data as Project;

  // Return full project details
  return {
    name: project.name,
    slug: project.slug,
    year: project.year,
    category: project.category,
    short_description: project.short_description,
    detailed_description: project.detailed_description,
    problem: project.problem,
    solution: project.solution,
    approach: project.approach,
    learned: project.learned,
    impact: project.impact,
    tech_stack: project.tech_stack,
    tags: project.tags,
    achievement: project.achievement,
    prize: project.prize,
    stars: project.stars,
    links: {
      github: project.github,
      demo: project.demo,
      video: project.video,
      chrome_store: project.chrome_store,
      tv_interview: project.tv_interview,
    },
  };
}
