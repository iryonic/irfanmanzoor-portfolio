export type ThemeMode = 'light' | 'dark';

export interface HeroPose {
  id: string;
  label: string;
  caption: string;
  poster_text?: string;
  hero_heading?: string;
  hero_lines?: string[];
  image_url: string;
  depth_url?: string;
  normal_url?: string;
  scale?: number;
  offset_x?: number;
  offset_y?: number;
}

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'x'
  | 'instagram'
  | 'youtube'
  | 'whatsapp'
  | 'telegram'
  | 'discord'
  | 'dribbble'
  | 'behance'
  | 'codepen'
  | 'website'
  | 'custom';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform | string;
  label: string;
  url: string;
}

export interface PortfolioProfile {
  id: number;
  full_name: string;
  brand_mark: string;
  headline: string;
  hero_title: string;
  hero_poster_text: string | null;
  about_image_url: string | null;
  about_hover_image_url: string | null;
  hero_subtitle: string;
  availability_label: string;
  is_available: boolean;
  bio: string;
  email: string;
  phone: string | null;
  location: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  social_links: SocialLinkItem[] | null;
  resume_url: string | null;
  languages: string[] | null;
  hero_model_type: 'depth_rig' | 'glb';
  hero_glb_url: string | null;
  hero_poses: HeroPose[] | null;
  meta_title: string | null;
  meta_description: string | null;
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  tagline: string;
  category: string;
  role: string;
  year: string;
  summary: string;
  challenge: string | null;
  solution: string | null;
  highlights: string[] | null;
  tech_stack: string[] | null;
  live_url: string | null;
  github_url: string | null;
  cover_image: string | null;
  accent_tone: string | null;
  featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface ExperienceItem {
  id: number;
  type: 'work' | 'education';
  title: string;
  organization: string;
  period: string;
  location: string | null;
  website_url: string | null;
  summary: string | null;
  highlights: string[] | null;
  sort_order: number;
}

export interface SkillItem {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  sort_order: number;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  project_type: string | null;
  message: string;
  ip_address: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface PortfolioPayload {
  profile: PortfolioProfile;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  skills: SkillItem[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
}
