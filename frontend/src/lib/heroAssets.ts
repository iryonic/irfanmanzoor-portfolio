import type { HeroPose } from '../types/portfolio';
import editorialPortraitImg from '../assets/portrait-editorial.jpg';
import hoodDepthImg from '../assets/hero/hood-depth.png';
import hoodNormalImg from '../assets/hero/hood-normal.png';
import hoodImg from '../assets/hero/hood.png';
import streetDepthImg from '../assets/hero/street-depth.png';
import streetNormalImg from '../assets/hero/street-normal.png';
import streetImg from '../assets/hero/street.png';
import studioDepthImg from '../assets/hero/studio-depth.png';
import studioNormalImg from '../assets/hero/studio-normal.png';
import studioImg from '../assets/hero/studio.png';

const BUILTIN_MAP: Record<string, string> = {
  'builtin:studio': studioImg,
  'builtin:studio_depth': studioDepthImg,
  'builtin:studio_normal': studioNormalImg,
  'builtin:hood': hoodImg,
  'builtin:hood_depth': hoodDepthImg,
  'builtin:hood_normal': hoodNormalImg,
  'builtin:street': streetImg,
  'builtin:street_depth': streetDepthImg,
  'builtin:street_normal': streetNormalImg,
  'builtin:about_primary': editorialPortraitImg,
  'builtin:about_hover': streetImg,
};

export function resolveHeroAsset(url: string | null | undefined, fallbackKey: string): string {
  if (url && BUILTIN_MAP[url]) {
    return BUILTIN_MAP[url];
  }
  if (url && url.trim().length > 0 && !url.startsWith('builtin:')) {
    return url;
  }
  return BUILTIN_MAP[fallbackKey] ?? studioImg;
}

export const BUILTIN_HERO_CHOICES = [
  { key: 'builtin:studio', label: 'Studio Front (Orange Hoodie)' },
  { key: 'builtin:hood', label: 'Hood Mode (Hood Up)' },
  { key: 'builtin:street', label: 'Street 3/4 (Cargo Tee)' },
] as const;

export const BUILTIN_ABOUT_CHOICES = [
  { key: 'builtin:about_primary', label: 'Editorial Outdoor' },
  { key: 'builtin:about_hover', label: 'Sunglasses Studio' },
  { key: 'builtin:studio', label: 'Orange Hoodie' },
  { key: 'builtin:hood', label: 'Hood Up' },
] as const;

export const DEFAULT_POSES: HeroPose[] = [
  {
    id: 'studio',
    label: 'Studio Front',
    caption: 'Full-Stack Architecture',
    poster_text: 'Irfan Manzoor',
    hero_heading: "Hello,\nI'm Irfan",
    hero_lines: [
      'Full Stack Web Developer',
      'PHP & Laravel Architecture',
      'MySQL & REST APIs',
      'React & Interactive UI',
    ],
    image_url: 'builtin:studio',
    depth_url: 'builtin:studio_depth',
    normal_url: 'builtin:studio_normal',
    scale: 1,
    offset_x: 0,
    offset_y: 0,
  },
  {
    id: 'hood',
    label: 'Hood Mode',
    caption: 'Deep Systems & APIs',
    poster_text: 'Full Stack',
    hero_heading: '3+ Years\nBuilding',
    hero_lines: [
      'BCA Honors · Computer Science',
      'Amar Singh College, Srinagar',
      'Shipping Web Systems Since 2023',
      'E-Commerce, Billing & SaaS Apps',
    ],
    image_url: 'builtin:hood',
    depth_url: 'builtin:hood_depth',
    normal_url: 'builtin:hood_normal',
    scale: 0.99,
    offset_x: 0,
    offset_y: 0,
  },
  {
    id: 'street',
    label: 'Street 3/4',
    caption: 'Frontend & Motion Craft',
    poster_text: 'Kashmir',
    hero_heading: 'Based From\nKashmir',
    hero_lines: [
      'Hyderpora, Jammu & Kashmir',
      'English, Urdu & Kashmiri',
      'Available Remote & Full-Time',
      'From Schema to Live Production',
    ],
    image_url: 'builtin:street',
    depth_url: 'builtin:street_depth',
    normal_url: 'builtin:street_normal',
    scale: 0.935,
    offset_x: -2,
    offset_y: 0.4,
  },
];

export function resolvePoseContent(
  pose: HeroPose | undefined,
  index: number,
  context: {
    fullName: string;
    heroPosterText?: string | null;
    location?: string | null;
    languages?: string[] | null;
  }
): { posterText: string; headingLines: string[]; detailLines: string[] } {
  const firstName = context.fullName.trim().split(/\s+/)[0] || 'Irfan';
  const presetMatch = DEFAULT_POSES.find((p) => p.id === pose?.id) ?? DEFAULT_POSES[index] ?? DEFAULT_POSES[0];

  const posterText =
    pose?.poster_text && pose.poster_text.trim().length > 0
      ? pose.poster_text.trim()
      : context.heroPosterText && context.heroPosterText.trim().length > 0
        ? context.heroPosterText.trim()
        : presetMatch.poster_text || context.fullName;

  const defaultHeading =
    index === 0
      ? `Hello,\nI'm ${firstName}`
      : presetMatch.hero_heading || `Hello,\nI'm ${firstName}`;

  let defaultLines = presetMatch.hero_lines || [];
  if (index === 2 && !pose?.hero_lines?.length) {
    defaultLines = [
      context.location || 'Hyderpora, Jammu & Kashmir',
      (context.languages && context.languages.length > 0 ? context.languages : ['English', 'Urdu', 'Kashmiri']).join(', '),
      'Available Remote & Full-Time',
      'From Schema to Live Production',
    ];
  }

  const rawHeading = pose?.hero_heading && pose.hero_heading.trim().length > 0 ? pose.hero_heading : defaultHeading;
  const rawLines =
    pose?.hero_lines && pose.hero_lines.some((line) => line.trim().length > 0)
      ? pose.hero_lines.map((line) => line.trim()).filter(Boolean)
      : defaultLines;

  return {
    posterText,
    headingLines: rawHeading.split('\n').map((l) => l.trim()).filter(Boolean),
    detailLines: rawLines.slice(0, 5),
  };
}
