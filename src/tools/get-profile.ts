import { supabase } from '../supabase.js';
import type { Profile } from '../types/database.js';

export async function getProfile() {
  const { data, error } = await supabase
    .from('profile')
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(`Failed to fetch profile: ${error?.message || 'No data'}`);
  }

  const profile = data as Profile;

  return {
    personal: {
      name: profile.name,
      title: profile.title,
      location: profile.location,
      timezone: profile.timezone,
      visa: profile.visa,
    },
    contact: {
      email: profile.email,
      phone: profile.phone,
      website: profile.website,
      github: profile.github,
      linkedin: profile.linkedin,
    },
    summary: {
      en: profile.summary_en,
      es: profile.summary_es,
    },
    languages: profile.languages,
  };
}
