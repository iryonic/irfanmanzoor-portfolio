import type {
  AdminUser,
  ContactMessageItem,
  ExperienceItem,
  PortfolioPayload,
  PortfolioProfile,
  ProjectItem,
  SkillItem,
} from '../types/portfolio';

import { invalidatePortfolioCache } from './defaultPortfolio';

const TOKEN_KEY = 'irfan_portfolio_admin_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

async function request<T>(url: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errMsg =
      data?.message ||
      (data?.errors ? (Object.values(data.errors).flat()[0] as string) : null) ||
      `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  if (auth && options.method && options.method !== 'GET') {
    invalidatePortfolioCache();
  }

  return data as T;
}

export const api = {
  getPortfolio: () => request<PortfolioPayload>('/api/portfolio'),
  submitContact: (payload: {
    name: string;
    email: string;
    subject?: string;
    project_type?: string;
    message: string;
  }) =>
    request<{ message: string; id: number }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: AdminUser }>('/api/auth/me', {}, true),
  logout: () => request<{ message: string }>('/api/auth/logout', { method: 'POST' }, true),
  updatePassword: (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) =>
    request<{ message: string }>(
      '/api/auth/password',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  adminOverview: () =>
    request<{
      stats: {
        projects_total: number;
        projects_published: number;
        projects_featured: number;
        experiences_total: number;
        skills_total: number;
        messages_unread: number;
        messages_total: number;
      };
      recent_messages: ContactMessageItem[];
    }>('/api/admin/overview', {}, true),

  getProfile: () => request<{ profile: PortfolioProfile }>('/api/admin/profile', {}, true),
  updateProfile: (payload: Partial<PortfolioProfile>) =>
    request<{ profile: PortfolioProfile }>(
      '/api/admin/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  uploadFile: (file: File, folder: 'projects' | 'hero' | 'about' | 'models' | 'resume' = 'projects') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return request<{ url: string; path: string; filename: string }>(
      '/api/admin/upload',
      { method: 'POST', body: formData },
      true
    );
  },

  adminProjects: () => request<{ projects: ProjectItem[] }>('/api/admin/projects', {}, true),
  createProject: (payload: Partial<ProjectItem>) =>
    request<{ project: ProjectItem }>(
      '/api/admin/projects',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateProject: (id: number, payload: Partial<ProjectItem>) =>
    request<{ project: ProjectItem }>(
      `/api/admin/projects/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteProject: (id: number) =>
    request<{ message: string }>(`/api/admin/projects/${id}`, { method: 'DELETE' }, true),

  adminExperiences: () => request<{ experiences: ExperienceItem[] }>('/api/admin/experiences', {}, true),
  createExperience: (payload: Partial<ExperienceItem>) =>
    request<{ experience: ExperienceItem }>(
      '/api/admin/experiences',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateExperience: (id: number, payload: Partial<ExperienceItem>) =>
    request<{ experience: ExperienceItem }>(
      `/api/admin/experiences/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteExperience: (id: number) =>
    request<{ message: string }>(`/api/admin/experiences/${id}`, { method: 'DELETE' }, true),

  adminSkills: () => request<{ skills: SkillItem[] }>('/api/admin/skills', {}, true),
  createSkill: (payload: Partial<SkillItem>) =>
    request<{ skill: SkillItem }>(
      '/api/admin/skills',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateSkill: (id: number, payload: Partial<SkillItem>) =>
    request<{ skill: SkillItem }>(
      `/api/admin/skills/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteSkill: (id: number) =>
    request<{ message: string }>(`/api/admin/skills/${id}`, { method: 'DELETE' }, true),

  adminMessages: () => request<{ messages: ContactMessageItem[] }>('/api/admin/messages', {}, true),
  toggleMessageRead: (id: number) =>
    request<{ message_record: ContactMessageItem }>(
      `/api/admin/messages/${id}/read`,
      { method: 'PATCH' },
      true
    ),
  deleteMessage: (id: number) =>
    request<{ message: string }>(`/api/admin/messages/${id}`, { method: 'DELETE' }, true),
};
