import { supabase } from '../supabase.js';
import type { Project, Achievement, Experience } from '../types/database.js';

export async function getStats() {
  // Fetch all projects
  const { data: projectsData, error: projectsError } = await supabase
    .from('projects')
    .select('*');

  if (projectsError || !projectsData) {
    throw new Error(`Failed to fetch projects: ${projectsError?.message || 'No data'}`);
  }

  const projects = projectsData as Project[];

  // Fetch all achievements
  const { data: achievementsData, error: achievementsError } = await supabase
    .from('achievements')
    .select('*');

  if (achievementsError || !achievementsData) {
    throw new Error(`Failed to fetch achievements: ${achievementsError?.message || 'No data'}`);
  }

  const achievements = achievementsData as Achievement[];

  // Calculate stats
  const totalProjects = projects.length;
  const hackathonWins = achievements.length;

  // Calculate total prize money
  const totalPrizes = achievements.reduce((sum, achievement) => {
    if (achievement.prize) {
      const match = achievement.prize.match(/\$?([\d,]+)/);
      if (match) {
        return sum + parseInt(match[1].replace(/,/g, ''));
      }
    }
    return sum;
  }, 0);

  // Projects by category
  const projectsByCategory = projects.reduce((acc, project) => {
    acc[project.category] = (acc[project.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Top technologies (count occurrences)
  const techCount = projects.reduce((acc, project) => {
    if (project.tech_stack && Array.isArray(project.tech_stack)) {
      project.tech_stack.forEach((tech) => {
        acc[tech] = (acc[tech] || 0) + 1;
      });
    }
    return acc;
  }, {} as Record<string, number>);

  const topTechnologies = Object.entries(techCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([tech, count]) => ({ tech, count }));

  // Projects by year
  const projectsByYear = projects.reduce((acc, project) => {
    acc[project.year] = (acc[project.year] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  // Calculate years of experience
  const { data: experiencesData } = await supabase
    .from('experiences')
    .select('duration');

  const experiences = (experiencesData || []) as Pick<Experience, 'duration'>[];

  const totalYearsExperience = experiences.reduce((sum, exp) => {
    if (exp.duration) {
      // Extract years from duration string (e.g., "2 years 3 months")
      const yearMatch = exp.duration.match(/(\d+)\s*year/);
      if (yearMatch) {
        return sum + parseInt(yearMatch[1]);
      }
    }
    return sum;
  }, 0) || 0;

  return {
    overview: {
      total_projects: totalProjects,
      hackathon_wins: hackathonWins,
      total_prizes_usd: totalPrizes,
      years_of_experience: totalYearsExperience,
    },
    projects_by_category: projectsByCategory,
    top_technologies: topTechnologies,
    projects_by_year: projectsByYear,
  };
}
