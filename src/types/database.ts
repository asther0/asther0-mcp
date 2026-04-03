export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profile: {
        Row: {
          id: string;
          name: string;
          title: string;
          location: string | null;
          timezone: string | null;
          visa: string | null;
          email: string | null;
          phone: string | null;
          website: string | null;
          github: string | null;
          linkedin: string | null;
          summary_en: string | null;
          summary_es: string | null;
          languages: Json | null;
          updated_at: string | null;
        };
      };
      experiences: {
        Row: {
          id: string;
          company: string;
          role: string;
          duration: string | null;
          start_date: string | null;
          end_date: string | null;
          bullets_en: string[] | null;
          bullets_es: string[] | null;
          tech_stack: string[] | null;
          sort_order: number | null;
          updated_at: string | null;
        };
      };
      projects: {
        Row: {
          id: string;
          slug: string;
          name: string;
          year: number;
          category: string;
          short_description: string | null;
          detailed_description: string | null;
          problem: string | null;
          solution: string | null;
          approach: string[] | null;
          learned: string[] | null;
          impact: Json | null;
          tech_stack: string[] | null;
          tags: string[] | null;
          achievement: string | null;
          prize: string | null;
          award: Json | null;
          stars: number | null;
          featured: boolean | null;
          pre_ai: boolean | null;
          confidential: boolean | null;
          github: string | null;
          demo: string | null;
          video: string | null;
          chrome_store: string | null;
          tv_interview: string | null;
          links: Json | null;
          updated_at: string | null;
        };
      };
      skills: {
        Row: {
          id: string;
          category: string;
          name: string;
          level: string | null;
          updated_at: string | null;
        };
      };
      education: {
        Row: {
          id: string;
          institution: string;
          degree: string | null;
          location: string | null;
          year: number | null;
          gpa: string | null;
          notes: string | null;
          sort_order: number | null;
          updated_at: string | null;
        };
      };
      certifications: {
        Row: {
          id: string;
          name: string;
          issuer: string | null;
          year: number | null;
          sort_order: number | null;
          updated_at: string | null;
        };
      };
      achievements: {
        Row: {
          id: string;
          place: string;
          event: string;
          year: number | null;
          prize: string | null;
          description_en: string | null;
          description_es: string | null;
          project_slug: string | null;
          sort_order: number | null;
          updated_at: string | null;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profile']['Row'];
export type Experience = Database['public']['Tables']['experiences']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'];
export type Skill = Database['public']['Tables']['skills']['Row'];
export type Education = Database['public']['Tables']['education']['Row'];
export type Certification = Database['public']['Tables']['certifications']['Row'];
export type Achievement = Database['public']['Tables']['achievements']['Row'];
