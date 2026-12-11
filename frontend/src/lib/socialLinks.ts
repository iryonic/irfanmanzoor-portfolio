import type { PortfolioProfile, SocialLinkItem, SocialPlatform } from '../types/portfolio';

export interface SocialPlatformMeta {
  key: SocialPlatform;
  label: string;
  placeholder: string;
}

export const SOCIAL_PLATFORM_PRESETS: SocialPlatformMeta[] = [
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { key: 'x', label: 'X / Twitter', placeholder: 'https://x.com/username' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@handle' },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/916006801960' },
  { key: 'telegram', label: 'Telegram', placeholder: 'https://t.me/username' },
  { key: 'discord', label: 'Discord', placeholder: 'https://discord.com/users/...' },
  { key: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/username' },
  { key: 'behance', label: 'Behance', placeholder: 'https://behance.net/username' },
  { key: 'codepen', label: 'CodePen', placeholder: 'https://codepen.io/username' },
  { key: 'website', label: 'Website', placeholder: 'https://yourdomain.com' },
  { key: 'custom', label: 'Custom Link', placeholder: 'https://...' },
];

export function getSocialPlatformMeta(platform: string): SocialPlatformMeta {
  const normalized = platform.trim().toLowerCase();
  return (
    SOCIAL_PLATFORM_PRESETS.find((item) => item.key === normalized) ??
    SOCIAL_PLATFORM_PRESETS[SOCIAL_PLATFORM_PRESETS.length - 1]
  );
}

export function sanitizeSocialHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return null;
  }

  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function legacySocialLinks(profile: PortfolioProfile): SocialLinkItem[] {
  const fallback: SocialLinkItem[] = [];
  if (profile.github_url?.trim()) {
    fallback.push({
      id: 'social-github',
      platform: 'github',
      label: 'GitHub',
      url: profile.github_url.trim(),
    });
  }
  if (profile.linkedin_url?.trim()) {
    fallback.push({
      id: 'social-linkedin',
      platform: 'linkedin',
      label: 'LinkedIn',
      url: profile.linkedin_url.trim(),
    });
  }
  if (profile.website_url?.trim()) {
    fallback.push({
      id: 'social-website',
      platform: 'website',
      label: 'Website',
      url: profile.website_url.trim(),
    });
  }
  return fallback;
}

export function getSocialEditorLinks(profile: PortfolioProfile): SocialLinkItem[] {
  if (Array.isArray(profile.social_links)) {
    return profile.social_links;
  }
  return legacySocialLinks(profile);
}

export function resolveSocialLinks(profile: PortfolioProfile): SocialLinkItem[] {
  const rawList = Array.isArray(profile.social_links)
    ? profile.social_links
    : legacySocialLinks(profile);

  const resolved: SocialLinkItem[] = [];
  for (const item of rawList) {
    const safeUrl = sanitizeSocialHref(item.url || '');
    if (!safeUrl) continue;
    const meta = getSocialPlatformMeta(item.platform || 'custom');
    resolved.push({
      id: item.id || `${meta.key}-${resolved.length}`,
      platform: (item.platform || meta.key).trim().toLowerCase(),
      label: (item.label || meta.label).trim(),
      url: safeUrl,
    });
  }
  return resolved;
}
