import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Check,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { api, getAuthToken, setAuthToken } from '../lib/api';
import { BUILTIN_ABOUT_CHOICES, BUILTIN_HERO_CHOICES, DEFAULT_POSES, resolveHeroAsset, resolvePoseContent } from '../lib/heroAssets';
import { getSocialEditorLinks, getSocialPlatformMeta, SOCIAL_PLATFORM_PRESETS } from '../lib/socialLinks';
import type {
  AdminUser,
  ContactMessageItem,
  ExperienceItem,
  HeroPose,
  PortfolioProfile,
  ProjectItem,
  SkillItem,
  SocialLinkItem,
} from '../types/portfolio';

type AdminTab = 'overview' | 'profile' | 'projects' | 'experiences' | 'skills' | 'messages' | 'security';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: UserCheck },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'experiences', label: 'Experience', icon: Briefcase },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'security', label: 'Security', icon: Shield },
];

export function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(() => Boolean(getAuthToken()));
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Login form
  const [loginEmail, setLoginEmail] = useState('hire.iry@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Admin datasets
  const [stats, setStats] = useState({
    projects_total: 0,
    projects_published: 0,
    projects_featured: 0,
    experiences_total: 0,
    skills_total: 0,
    messages_unread: 0,
    messages_total: 0,
  });
  const [recentMessages, setRecentMessages] = useState<ContactMessageItem[]>([]);
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);

  // Editors
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [editingExperience, setEditingExperience] = useState<Partial<ExperienceItem> | null>(null);
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItem> | null>(null);
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [saving, setSaving] = useState(false);

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const loadAllData = useCallback(async () => {
    const [ov, prof, projs, exps, sks, msgs] = await Promise.all([
      api.adminOverview(),
      api.getProfile(),
      api.adminProjects(),
      api.adminExperiences(),
      api.adminSkills(),
      api.adminMessages(),
    ]);
    setStats(ov.stats);
    setRecentMessages(ov.recent_messages);
    setProfile(prof.profile);
    setProjects(projs.projects);
    setExperiences(exps.experiences);
    setSkills(sks.skills);
    setMessages(msgs.messages);
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    api
      .me()
      .then(async (res) => {
        setUser(res.user);
        await loadAllData();
      })
      .catch(() => {
        setAuthToken(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    try {
      const res = await api.login(loginEmail, loginPassword);
      setAuthToken(res.token);
      setUser(res.user);
      setLoginPassword('');
      await loadAllData();
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAuthToken(null);
    setUser(null);
  };

  const handleUpload = async (
    file: File,
    folder: 'projects' | 'hero' | 'about' | 'models' | 'resume',
    onSuccess: (url: string) => void
  ) => {
    setSaving(true);
    try {
      const res = await api.uploadFile(file, folder);
      onSuccess(res.url);
      flash('ok', `Uploaded ${res.filename}`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <p className="font-mono-meta text-[13px]" style={{ color: 'var(--text-muted)' }}>
          Verifying admin session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col justify-between p-4 sm:p-6">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
          <Link
            to="/"
            className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
            Back to portfolio
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-12">
          <div className="surface-card rounded-[20px] p-6 sm:p-8" style={{ boxShadow: 'var(--shadow-md)' }}>
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--bg-raised)', color: 'var(--accent)' }}
              >
                <Lock size={16} strokeWidth={1.5} />
              </span>
              <div>
                <h1 className="text-[20px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Portfolio Admin
                </h1>
                <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                  Laravel Sanctum workspace
                </p>
              </div>
            </div>

            {notice && (
              <div
                className="mt-4 rounded-[8px] border px-3 py-2 text-[13px]"
                style={{
                  borderColor: notice.type === 'ok' ? 'var(--positive)' : 'var(--negative)',
                  color: notice.type === 'ok' ? 'var(--positive)' : 'var(--negative)',
                }}
              >
                {notice.text}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="adm-email" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Admin email
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="focus-ring mt-1.5 h-11 w-full rounded-[8px] border px-3 text-[14px]"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="adm-pass" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <PasswordInput
                  id="adm-pass"
                  required
                  value={loginPassword}
                  onChange={setLoginPassword}
                  placeholder="Enter admin password"
                  inputClassName="h-11 text-[14px]"
                />
              </div>

              <button
                type="submit"
                disabled={loginBusy}
                className="focus-ring flex h-11 w-full items-center justify-center rounded-[8px] text-[14px] font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--text-primary)',
                  color: 'var(--bg-page)',
                }}
              >
                {loginBusy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>

        <div />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Top header */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              Live site
            </Link>
            <span className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
              {profile?.brand_mark || 'irfan.dev'} admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium"
              style={{
                backgroundColor: 'var(--bg-page)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 p-4 sm:p-6 lg:flex-row">
        {/* Sidebar / mobile horizontal tabs */}
        <aside className="w-full shrink-0 lg:w-60">
          <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="focus-ring flex h-9 shrink-0 items-center justify-between gap-2.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-raised)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--border-hairline)' : '1px solid transparent',
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} strokeWidth={1.5} style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }} />
                    {tab.label}
                  </span>
                  {tab.id === 'messages' && stats.messages_unread > 0 && (
                    <span
                      className="font-mono-meta rounded px-1.5 py-0.5 text-[11px]"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {stats.messages_unread}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 space-y-6">
          {notice && (
            <div
              className="flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-[13px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: notice.type === 'ok' ? 'var(--positive)' : 'var(--negative)',
                color: notice.type === 'ok' ? 'var(--positive)' : 'var(--negative)',
              }}
            >
              {notice.type === 'ok' && <Check size={15} strokeWidth={1.5} />}
              <span>{notice.text}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Published projects', value: stats.projects_published },
                  { label: 'Featured work', value: stats.projects_featured },
                  { label: 'Skills & tools', value: stats.skills_total },
                  { label: 'Unread messages', value: stats.messages_unread },
                ].map((card) => (
                  <div key={card.label} className="surface-card rounded-[14px] p-5">
                    <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                      {card.label}
                    </p>
                    <p
                      className="font-mono-meta mt-2 text-[28px] font-medium leading-none"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {String(card.value).padStart(2, '0')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="surface-card rounded-[16px] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    Recent contact messages
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className="text-[13px] font-medium"
                    style={{ color: 'var(--accent)' }}
                  >
                    Open inbox
                  </button>
                </div>

                {recentMessages.length === 0 ? (
                  <p className="mt-4 text-[14px]" style={{ color: 'var(--text-muted)' }}>
                    No messages received yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                    {recentMessages.map((msg) => (
                      <div key={msg.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
                            {msg.name}{' '}
                            <span className="font-normal" style={{ color: 'var(--text-muted)' }}>
                              ({msg.email})
                            </span>
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                            {msg.message}
                          </p>
                        </div>
                        <span className="font-mono-meta text-[12px]" style={{ color: msg.is_read ? 'var(--text-muted)' : 'var(--accent)' }}>
                          {msg.is_read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PROFILE & EDITORIAL HERO */}
          {activeTab === 'profile' && profile && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  const res = await api.updateProfile(profile);
                  setProfile(res.profile);
                  flash('ok', 'Profile and Hero sequence saved');
                } catch (err) {
                  flash('err', err instanceof Error ? err.message : 'Save failed');
                } finally {
                  setSaving(false);
                }
              }}
              className="surface-card space-y-6 rounded-[16px] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Identity & Editorial Hero configuration
                </h2>
                <button
                  type="submit"
                  disabled={saving}
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-[8px] px-4 text-[13px] font-medium"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                >
                  <Save size={14} strokeWidth={1.5} />
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" value={profile.full_name} onChange={(v) => setProfile({ ...profile, full_name: v })} />
                <Field label="Brand mark" value={profile.brand_mark} onChange={(v) => setProfile({ ...profile, brand_mark: v })} />
                <Field label="Headline" value={profile.headline} onChange={(v) => setProfile({ ...profile, headline: v })} />
                <Field
                  label="Availability label"
                  value={profile.availability_label}
                  onChange={(v) => setProfile({ ...profile, availability_label: v })}
                />
                <Field label="Email" value={profile.email} onChange={(v) => setProfile({ ...profile, email: v })} />
                <Field label="Phone" value={profile.phone || ''} onChange={(v) => setProfile({ ...profile, phone: v })} />
                <Field label="Location" value={profile.location || ''} onChange={(v) => setProfile({ ...profile, location: v })} />
                <div>
                  <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Resume PDF URL / Upload
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={profile.resume_url || ''}
                      onChange={(e) => setProfile({ ...profile, resume_url: e.target.value })}
                      placeholder="/storage/uploads/resume/..."
                      className="focus-ring h-10 flex-1 rounded-[8px] border px-3 text-[13px]"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <label
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-[13px] font-medium"
                      style={{
                        backgroundColor: 'var(--bg-raised)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Upload size={14} strokeWidth={1.5} />
                      PDF
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUpload(file, 'resume', (url) => setProfile({ ...profile, resume_url: url }));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Dynamic Social Accounts & Profile Links Manager */}
              {(() => {
                const socialList = getSocialEditorLinks(profile);
                const syncSocialLinks = (next: SocialLinkItem[]) => {
                  const pickUrl = (platformKey: string) => {
                    const found = next.find((item) => item.platform === platformKey && item.url.trim() !== '');
                    return found ? found.url.trim() : null;
                  };
                  setProfile({
                    ...profile,
                    social_links: next,
                    github_url: pickUrl('github'),
                    linkedin_url: pickUrl('linkedin'),
                    website_url: pickUrl('website'),
                  });
                };

                const addSocialPreset = (platformKey: string) => {
                  const meta = getSocialPlatformMeta(platformKey);
                  const nextItem: SocialLinkItem = {
                    id: `social-${platformKey}-${Date.now()}`,
                    platform: meta.key,
                    label: meta.label,
                    url: '',
                  };
                  syncSocialLinks([...socialList, nextItem]);
                };

                const patchSocial = (idx: number, patch: Partial<SocialLinkItem>) => {
                  syncSocialLinks(socialList.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
                };

                const moveSocial = (idx: number, delta: -1 | 1) => {
                  const target = idx + delta;
                  if (target < 0 || target >= socialList.length) return;
                  const copy = [...socialList];
                  const [moved] = copy.splice(idx, 1);
                  copy.splice(target, 0, moved);
                  syncSocialLinks(copy);
                };

                const removeSocial = (idx: number) => {
                  syncSocialLinks(socialList.filter((_, i) => i !== idx));
                };

                return (
                  <div
                    className="rounded-[12px] border p-4 sm:p-5"
                    style={{
                      backgroundColor: 'var(--bg-page)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                          Social Accounts &amp; Links
                        </h3>
                        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          Add GitHub, LinkedIn, X, Instagram, YouTube, WhatsApp, Telegram, or custom links — shown in Menu &amp; Contact.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addSocialPreset('custom')}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border px-3 text-[12px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Plus size={13} />
                        Add link
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {SOCIAL_PLATFORM_PRESETS.filter((p) => p.key !== 'custom').map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => addSocialPreset(preset.key)}
                          className="rounded-[6px] border px-2.5 py-1 text-[11px] font-medium transition-colors"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>

                    {socialList.length === 0 ? (
                      <p className="mt-4 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                        No social links added yet. Click any platform above to add one.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-2.5">
                        {socialList.map((item, idx) => {
                          const meta = getSocialPlatformMeta(item.platform);
                          return (
                            <div
                              key={item.id || idx}
                              className="grid gap-2.5 rounded-[10px] border p-3 sm:grid-cols-12 sm:items-end"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-hairline)',
                              }}
                            >
                              <div className="sm:col-span-3">
                                <label className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                                  Platform
                                </label>
                                <select
                                  value={item.platform}
                                  onChange={(e) => {
                                    const nextMeta = getSocialPlatformMeta(e.target.value);
                                    const wasDefaultLabel = item.label === meta.label || !item.label.trim();
                                    patchSocial(idx, {
                                      platform: e.target.value,
                                      label: wasDefaultLabel ? nextMeta.label : item.label,
                                    });
                                  }}
                                  className="focus-ring mt-1 h-9 w-full rounded-[7px] border px-2.5 text-[13px]"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--text-primary)',
                                  }}
                                >
                                  {SOCIAL_PLATFORM_PRESETS.map((opt) => (
                                    <option key={opt.key} value={opt.key}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="sm:col-span-3">
                                <label className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                                  Display label
                                </label>
                                <input
                                  type="text"
                                  value={item.label}
                                  onChange={(e) => patchSocial(idx, { label: e.target.value })}
                                  placeholder={meta.label}
                                  className="focus-ring mt-1 h-9 w-full rounded-[7px] border px-2.5 text-[13px]"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--text-primary)',
                                  }}
                                />
                              </div>

                              <div className="sm:col-span-4">
                                <label className="block text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                                  Profile URL
                                </label>
                                <input
                                  type="text"
                                  value={item.url}
                                  onChange={(e) => patchSocial(idx, { url: e.target.value })}
                                  placeholder={meta.placeholder}
                                  className="focus-ring mt-1 h-9 w-full rounded-[7px] border px-2.5 text-[13px]"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--text-primary)',
                                  }}
                                />
                              </div>

                              <div className="flex items-center justify-end gap-1 sm:col-span-2">
                                <button
                                  type="button"
                                  onClick={() => moveSocial(idx, -1)}
                                  disabled={idx === 0}
                                  aria-label="Move social link up"
                                  className="inline-flex h-9 w-8 items-center justify-center rounded-[7px] border disabled:opacity-40"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--text-secondary)',
                                  }}
                                >
                                  <ArrowUp size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveSocial(idx, 1)}
                                  disabled={idx === socialList.length - 1}
                                  aria-label="Move social link down"
                                  className="inline-flex h-9 w-8 items-center justify-center rounded-[7px] border disabled:opacity-40"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--text-secondary)',
                                  }}
                                >
                                  <ArrowDown size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSocial(idx)}
                                  aria-label="Remove social link"
                                  className="inline-flex h-9 w-8 items-center justify-center rounded-[7px] border"
                                  style={{
                                    backgroundColor: 'var(--bg-page)',
                                    borderColor: 'var(--border-hairline)',
                                    color: 'var(--negative)',
                                  }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              <Field label="Hero title" value={profile.hero_title} onChange={(v) => setProfile({ ...profile, hero_title: v })} />

              <div>
                <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Hero subtitle
                </label>
                <textarea
                  rows={2}
                  value={profile.hero_subtitle}
                  onChange={(e) => setProfile({ ...profile, hero_subtitle: e.target.value })}
                  className="focus-ring mt-1.5 w-full rounded-[8px] border p-3 text-[14px]"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Professional bio
                </label>
                <textarea
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="focus-ring mt-1.5 w-full rounded-[8px] border p-3 text-[14px]"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {/* Dynamic Editorial Hero Portrait Sequence Manager */}
              {(() => {
                const heroPoses: HeroPose[] =
                  profile.hero_poses && profile.hero_poses.length > 0
                    ? profile.hero_poses
                    : DEFAULT_POSES;
                const updatePoses = (next: HeroPose[]) => setProfile({ ...profile, hero_poses: next });
                const patchPose = (idx: number, patch: Partial<HeroPose>) => {
                  const next = heroPoses.map((item, i) => (i === idx ? { ...item, ...patch } : item));
                  updatePoses(next);
                };
                const movePose = (idx: number, dir: -1 | 1) => {
                  const target = idx + dir;
                  if (target < 0 || target >= heroPoses.length) return;
                  const next = [...heroPoses];
                  const [moved] = next.splice(idx, 1);
                  next.splice(target, 0, moved);
                  updatePoses(next);
                };
                const addPose = () => {
                  const n = heroPoses.length + 1;
                  updatePoses([
                    ...heroPoses,
                    {
                      id: `look-${Date.now()}`,
                      label: `Editorial Look ${n}`,
                      caption: 'Full-Stack Engineering',
                      image_url: 'builtin:studio',
                      poster_text: profile.hero_poster_text || profile.full_name,
                      hero_heading: 'Custom\nHeadline',
                      hero_lines: ['Highlight line 1', 'Highlight line 2'],
                      scale: 1,
                      offset_x: 0,
                      offset_y: 0,
                    },
                  ]);
                };
                const removePose = (idx: number) => {
                  if (heroPoses.length <= 1) return;
                  updatePoses(heroPoses.filter((_, i) => i !== idx));
                };

                return (
                  <div
                    className="space-y-4 rounded-[12px] border p-4 sm:p-5"
                    style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                          <h3 className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                            Hero Portrait Scroll Sequence ({heroPoses.length})
                          </h3>
                        </div>
                        <p className="mt-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          Upload transparent PNG cutouts or choose presets. Order sets the scroll choreography from initial load downward, then click Save changes above.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updatePoses(DEFAULT_POSES)}
                          className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[12px] font-medium"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <RotateCcw size={13} strokeWidth={1.5} />
                          Restore built-ins
                        </button>
                        <button
                          type="button"
                          onClick={addPose}
                          className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          <Plus size={13} strokeWidth={1.75} />
                          Add Hero Image
                        </button>
                      </div>
                    </div>

                    <div
                      className="rounded-[10px] border p-3.5"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Default hero backdrop poster text
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={profile.hero_poster_text ?? ''}
                        onChange={(e) => setProfile({ ...profile, hero_poster_text: e.target.value })}
                        placeholder={profile.full_name || 'Irfan Manzoor'}
                        className="focus-ring mt-1.5 h-10 w-full rounded-[8px] border px-3 text-[14px]"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Default backdrop wordmark used when a slide below leaves its own wordmark empty.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {heroPoses.map((pose, idx) => {
                        const previewSrc = resolveHeroAsset(pose.image_url, 'builtin:studio');
                        const scaleVal = pose.scale ?? 1;
                        const oxVal = pose.offset_x ?? 0;
                        const oyVal = pose.offset_y ?? 0;
                        const fallbackCopy = resolvePoseContent(pose, idx, {
                          fullName: profile.full_name,
                          heroPosterText: profile.hero_poster_text,
                          location: profile.location,
                          languages: profile.languages,
                        });

                        return (
                          <div
                            key={pose.id || idx}
                            className="flex flex-col gap-4 rounded-[10px] border p-3.5 sm:flex-row sm:items-start"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                            }}
                          >
                            {/* Live Preview Thumbnail */}
                            <div
                              className="relative flex aspect-[3/4] w-24 shrink-0 items-end justify-center overflow-hidden rounded-[8px] border sm:w-28"
                              style={{
                                backgroundColor: 'var(--bg-raised)',
                                borderColor: 'var(--border-hairline)',
                              }}
                            >
                              <img
                                src={previewSrc}
                                alt={pose.label || `Hero pose ${idx + 1}`}
                                className="h-[92%] w-full object-contain object-bottom"
                                style={{
                                  transform: `translate3d(${oxVal}%, ${oyVal}%, 0) scale(${scaleVal})`,
                                }}
                              />
                              <span
                                className="font-mono-meta absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px]"
                                style={{
                                  backgroundColor: 'color-mix(in srgb, var(--bg-page) 85%, transparent)',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                {idx + 1}
                              </span>
                            </div>

                            {/* Editable Metadata, Upload & Framing */}
                            <div className="flex-1 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                                  {pose.label || `Look ${idx + 1}`}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => movePose(idx, -1)}
                                    title="Move earlier in sequence"
                                    className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-md border disabled:opacity-35"
                                    style={{
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-secondary)',
                                    }}
                                  >
                                    <ArrowUp size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === heroPoses.length - 1}
                                    onClick={() => movePose(idx, 1)}
                                    title="Move later in sequence"
                                    className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-md border disabled:opacity-35"
                                    style={{
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-secondary)',
                                    }}
                                  >
                                    <ArrowDown size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={heroPoses.length <= 1}
                                    onClick={() => removePose(idx)}
                                    title="Remove image from sequence"
                                    className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-md border disabled:opacity-35"
                                    style={{
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--negative)',
                                    }}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>

                              <div className="grid gap-3 sm:grid-cols-3">
                                <Field
                                  label="Slide backdrop text"
                                  value={pose.poster_text ?? ''}
                                  placeholder={fallbackCopy.posterText}
                                  onChange={(v) => patchPose(idx, { poster_text: v })}
                                />
                                <Field
                                  label="Look name"
                                  value={pose.label}
                                  onChange={(v) => patchPose(idx, { label: v })}
                                />
                                <Field
                                  label="Subtitle note"
                                  value={pose.caption || ''}
                                  onChange={(v) => patchPose(idx, { caption: v })}
                                />
                              </div>

                              <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                  <label className="block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                                    Hero display heading (2 lines max)
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={pose.hero_heading ?? ''}
                                    onChange={(e) => patchPose(idx, { hero_heading: e.target.value })}
                                    placeholder={fallbackCopy.headingLines.join('\n')}
                                    className="focus-ring mt-1 w-full rounded-[8px] border p-2.5 text-[12px] leading-snug"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                                    Hero detail lines (one per line — age, location, role...)
                                  </label>
                                  <textarea
                                    rows={4}
                                    value={(pose.hero_lines ?? []).join('\n')}
                                    onChange={(e) => patchPose(idx, { hero_lines: e.target.value.split('\n') })}
                                    placeholder={fallbackCopy.detailLines.join('\n')}
                                    className="focus-ring mt-1 w-full rounded-[8px] border p-2.5 text-[12px] leading-snug"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                                  Portrait image (Upload cutout PNG/WebP or enter URL)
                                </label>
                                <div className="mt-1 flex flex-wrap gap-2">
                                  <input
                                    type="text"
                                    value={pose.image_url}
                                    onChange={(e) => patchPose(idx, { image_url: e.target.value })}
                                    placeholder="/storage/uploads/hero/... or builtin:studio"
                                    className="focus-ring h-9 min-w-[200px] flex-1 rounded-[8px] border px-3 text-[12px]"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                  <label
                                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-[12px] font-medium"
                                    style={{
                                      backgroundColor: 'var(--bg-raised)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  >
                                    <Upload size={13} strokeWidth={1.5} />
                                    Upload Image
                                    <input
                                      type="file"
                                      accept=".png,.webp,.jpg,.jpeg,.avif"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleUpload(file, 'hero', (url) => patchPose(idx, { image_url: url }));
                                        }
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                </div>
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                    Presets:
                                  </span>
                                  {BUILTIN_HERO_CHOICES.map((preset) => (
                                    <button
                                      key={preset.key}
                                      type="button"
                                      onClick={() => patchPose(idx, { image_url: preset.key })}
                                      className="focus-ring rounded border px-2 py-0.5 text-[11px] transition-colors"
                                      style={{
                                        borderColor:
                                          pose.image_url === preset.key ? 'var(--accent)' : 'var(--border-hairline)',
                                        color:
                                          pose.image_url === preset.key ? 'var(--text-primary)' : 'var(--text-muted)',
                                      }}
                                    >
                                      {preset.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Optional Match-Cut Framing Alignment */}
                              <div className="grid grid-cols-3 gap-2.5 pt-1">
                                <div>
                                  <label className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                    Scale ({scaleVal.toFixed(2)}x)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0.6"
                                    max="1.6"
                                    value={scaleVal}
                                    onChange={(e) => patchPose(idx, { scale: Number(e.target.value) || 1 })}
                                    className="focus-ring mt-1 h-8 w-full rounded-[6px] border px-2 text-[12px]"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                    Offset X (%)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="-30"
                                    max="30"
                                    value={oxVal}
                                    onChange={(e) => patchPose(idx, { offset_x: Number(e.target.value) || 0 })}
                                    className="focus-ring mt-1 h-8 w-full rounded-[6px] border px-2 text-[12px]"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                    Offset Y (%)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="-30"
                                    max="30"
                                    value={oyVal}
                                    onChange={(e) => patchPose(idx, { offset_y: Number(e.target.value) || 0 })}
                                    className="focus-ring mt-1 h-8 w-full rounded-[6px] border px-2 text-[12px]"
                                    style={{
                                      backgroundColor: 'var(--bg-page)',
                                      borderColor: 'var(--border-hairline)',
                                      color: 'var(--text-primary)',
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* About Section Interactive Base & Hover Reveal Portraits */}
              <div
                className="space-y-4 rounded-[12px] border p-4 sm:p-5"
                style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      About Section Interactive Portraits
                    </h3>
                    <p className="mt-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      Manage the default About portrait and the second image revealed when hovering or tapping it.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        about_image_url: 'builtin:about_primary',
                        about_hover_image_url: 'builtin:about_hover',
                      })
                    }
                    className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[12px] font-medium"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <RotateCcw size={13} strokeWidth={1.5} />
                    Restore About defaults
                  </button>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {[
                    {
                      field: 'about_image_url' as const,
                      title: 'Primary portrait (Default)',
                      fallbackKey: 'builtin:about_primary',
                      darkStage: false,
                    },
                    {
                      field: 'about_hover_image_url' as const,
                      title: 'Secondary reveal portrait (Hover / Tap)',
                      fallbackKey: 'builtin:about_hover',
                      darkStage: true,
                    },
                  ].map((item) => {
                    const currentVal = profile[item.field] ?? item.fallbackKey;
                    const resolvedUrl = resolveHeroAsset(currentVal, item.fallbackKey);
                    return (
                      <div
                        key={item.field}
                        className="flex flex-col gap-3 rounded-[10px] border p-3.5 sm:flex-row sm:items-start"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        <div
                          className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-[8px] border"
                          style={{
                            backgroundColor: item.darkStage ? '#070709' : 'var(--bg-raised)',
                            borderColor: 'var(--border-hairline)',
                          }}
                        >
                          <img
                            src={resolvedUrl}
                            alt={item.title}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>

                        <div className="flex-1 space-y-2.5">
                          <p className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                            {item.title}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <input
                              type="text"
                              value={profile[item.field] ?? ''}
                              onChange={(e) => setProfile({ ...profile, [item.field]: e.target.value })}
                              placeholder={item.fallbackKey}
                              className="focus-ring h-9 min-w-[160px] flex-1 rounded-[8px] border px-3 text-[12px]"
                              style={{
                                backgroundColor: 'var(--bg-page)',
                                borderColor: 'var(--border-hairline)',
                                color: 'var(--text-primary)',
                              }}
                            />
                            <label
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-[12px] font-medium"
                              style={{
                                backgroundColor: 'var(--bg-raised)',
                                borderColor: 'var(--border-hairline)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              <Upload size={13} strokeWidth={1.5} />
                              Upload Image
                              <input
                                type="file"
                                accept=".png,.webp,.jpg,.jpeg,.avif"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleUpload(file, 'about', (url) =>
                                      setProfile({ ...profile, [item.field]: url })
                                    );
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              Presets:
                            </span>
                            {BUILTIN_ABOUT_CHOICES.map((preset) => (
                              <button
                                key={preset.key}
                                type="button"
                                onClick={() => setProfile({ ...profile, [item.field]: preset.key })}
                                className="focus-ring rounded border px-2 py-0.5 text-[11px] transition-colors"
                                style={{
                                  borderColor:
                                    currentVal === preset.key ? 'var(--accent)' : 'var(--border-hairline)',
                                  color:
                                    currentVal === preset.key ? 'var(--text-primary)' : 'var(--text-muted)',
                                }}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </form>
          )}

          {/* PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Projects ({projects.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      title: '',
                      slug: '',
                      tagline: '',
                      category: 'Web Application',
                      role: 'Full Stack Developer',
                      year: '2026',
                      summary: '',
                      challenge: '',
                      solution: '',
                      highlights: [],
                      tech_stack: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS'],
                      live_url: '',
                      github_url: '',
                      cover_image: '',
                      featured: false,
                      is_published: true,
                      sort_order: projects.length + 1,
                    })
                  }
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-medium"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                >
                  <Plus size={15} strokeWidth={1.5} />
                  Add project
                </button>
              </div>

              {editingProject && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSaving(true);
                    try {
                      if (editingProject.id) {
                        await api.updateProject(editingProject.id, editingProject);
                        flash('ok', 'Project updated');
                      } else {
                        await api.createProject(editingProject);
                        flash('ok', 'Project created');
                      }
                      setEditingProject(null);
                      await loadAllData();
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Save failed');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="surface-card space-y-4 rounded-[16px] p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      {editingProject.id ? `Edit ${editingProject.title}` : 'New project'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="text-[13px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field
                      label="Title"
                      value={editingProject.title || ''}
                      onChange={(v) => setEditingProject({ ...editingProject, title: v })}
                    />
                    <Field
                      label="Category"
                      value={editingProject.category || ''}
                      onChange={(v) => setEditingProject({ ...editingProject, category: v })}
                    />
                    <Field
                      label="Year"
                      value={editingProject.year || ''}
                      onChange={(v) => setEditingProject({ ...editingProject, year: v })}
                    />
                  </div>

                  <Field
                    label="Tagline"
                    value={editingProject.tagline || ''}
                    onChange={(v) => setEditingProject({ ...editingProject, tagline: v })}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Live URL"
                      value={editingProject.live_url || ''}
                      onChange={(v) => setEditingProject({ ...editingProject, live_url: v })}
                    />
                    <Field
                      label="GitHub URL"
                      value={editingProject.github_url || ''}
                      onChange={(v) => setEditingProject({ ...editingProject, github_url: v })}
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Cover screenshot URL / Upload
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={editingProject.cover_image || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, cover_image: e.target.value })}
                        placeholder="Optional image URL"
                        className="focus-ring h-10 flex-1 rounded-[8px] border px-3 text-[13px]"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <label
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-[13px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-raised)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Upload size={14} strokeWidth={1.5} />
                        Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleUpload(file, 'projects', (url) =>
                                setEditingProject({ ...editingProject, cover_image: url })
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Summary
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingProject.summary || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, summary: e.target.value })}
                      className="focus-ring mt-1.5 w-full rounded-[8px] border p-3 text-[13px]"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <Field
                    label="Tech stack (comma separated)"
                    value={(editingProject.tech_stack || []).join(', ')}
                    onChange={(v) =>
                      setEditingProject({
                        ...editingProject,
                        tech_stack: v
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />

                  <div className="flex flex-wrap items-center gap-6">
                    <label className="inline-flex items-center gap-2 text-[13px]" style={{ color: 'var(--text-primary)' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(editingProject.featured)}
                        onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                      />
                      Featured showcase
                    </label>
                    <label className="inline-flex items-center gap-2 text-[13px]" style={{ color: 'var(--text-primary)' }}>
                      <input
                        type="checkbox"
                        checked={editingProject.is_published !== false}
                        onChange={(e) => setEditingProject({ ...editingProject, is_published: e.target.checked })}
                      />
                      Published
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-[8px] px-4 text-[13px] font-medium"
                    style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                  >
                    <Save size={14} strokeWidth={1.5} />
                    {saving ? 'Saving...' : 'Save project'}
                  </button>
                </form>
              )}

              <div className="grid gap-3">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="surface-card flex flex-col justify-between gap-3 rounded-[14px] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                          {p.title}
                        </span>
                        {p.featured && (
                          <span
                            className="font-mono-meta rounded px-1.5 py-0.5 text-[11px]"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                          >
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                        {p.category} · {p.year} · {p.tagline}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProject(p)}
                        className="focus-ring h-8 rounded-[6px] border px-3 text-[12px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-raised)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete ${p.title}?`)) return;
                          await api.deleteProject(p.id);
                          flash('ok', 'Project deleted');
                          await loadAllData();
                        }}
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-[6px] border"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--negative)',
                        }}
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXPERIENCES */}
          {activeTab === 'experiences' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Experience & Education ({experiences.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingExperience({
                      type: 'work',
                      title: '',
                      organization: '',
                      period: '',
                      location: '',
                      website_url: '',
                      summary: '',
                      highlights: [],
                      sort_order: experiences.length + 1,
                    })
                  }
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-medium"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                >
                  <Plus size={15} strokeWidth={1.5} />
                  Add entry
                </button>
              </div>

              {editingExperience && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSaving(true);
                    try {
                      if (editingExperience.id) {
                        await api.updateExperience(editingExperience.id, editingExperience);
                      } else {
                        await api.createExperience(editingExperience);
                      }
                      setEditingExperience(null);
                      flash('ok', 'Timeline entry saved');
                      await loadAllData();
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Save failed');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="surface-card space-y-4 rounded-[16px] p-5"
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Type
                      </label>
                      <select
                        value={editingExperience.type || 'work'}
                        onChange={(e) =>
                          setEditingExperience({
                            ...editingExperience,
                            type: e.target.value as 'work' | 'education',
                          })
                        }
                        className="focus-ring mt-1.5 h-10 w-full rounded-[8px] border px-3 text-[13px]"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <option value="work">Work History</option>
                        <option value="education">Education</option>
                      </select>
                    </div>
                    <Field
                      label="Role / Degree"
                      value={editingExperience.title || ''}
                      onChange={(v) => setEditingExperience({ ...editingExperience, title: v })}
                    />
                    <Field
                      label="Organization"
                      value={editingExperience.organization || ''}
                      onChange={(v) => setEditingExperience({ ...editingExperience, organization: v })}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field
                      label="Period"
                      value={editingExperience.period || ''}
                      onChange={(v) => setEditingExperience({ ...editingExperience, period: v })}
                    />
                    <Field
                      label="Location"
                      value={editingExperience.location || ''}
                      onChange={(v) => setEditingExperience({ ...editingExperience, location: v })}
                    />
                    <Field
                      label="Website URL"
                      value={editingExperience.website_url || ''}
                      onChange={(v) => setEditingExperience({ ...editingExperience, website_url: v })}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Summary
                    </label>
                    <textarea
                      rows={2}
                      value={editingExperience.summary || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, summary: e.target.value })}
                      className="focus-ring mt-1.5 w-full rounded-[8px] border p-3 text-[13px]"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="focus-ring h-9 rounded-[8px] px-4 text-[13px] font-medium"
                      style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                    >
                      Save entry
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingExperience(null)}
                      className="h-9 rounded-[8px] border px-4 text-[13px]"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-3">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="surface-card flex flex-col justify-between gap-3 rounded-[14px] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        {exp.title} — {exp.organization}
                      </p>
                      <p className="font-mono-meta mt-0.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                        {exp.type} · {exp.period}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExperience(exp)}
                        className="focus-ring h-8 rounded-[6px] border px-3 text-[12px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-raised)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteExperience(exp.id);
                          flash('ok', 'Entry deleted');
                          await loadAllData();
                        }}
                        className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-[6px] border"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--negative)',
                        }}
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Skills ({skills.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSkill({
                      name: '',
                      category: 'Frontend',
                      proficiency: 90,
                      sort_order: skills.length + 1,
                    })
                  }
                  className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-medium"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                >
                  <Plus size={15} strokeWidth={1.5} />
                  Add skill
                </button>
              </div>

              {editingSkill && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSaving(true);
                    try {
                      if (editingSkill.id) {
                        await api.updateSkill(editingSkill.id, editingSkill);
                      } else {
                        await api.createSkill(editingSkill);
                      }
                      setEditingSkill(null);
                      flash('ok', 'Skill saved');
                      await loadAllData();
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Save failed');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="surface-card grid gap-4 rounded-[16px] p-5 sm:grid-cols-4 sm:items-end"
                >
                  <Field
                    label="Skill name"
                    value={editingSkill.name || ''}
                    onChange={(v) => setEditingSkill({ ...editingSkill, name: v })}
                  />
                  <Field
                    label="Category"
                    value={editingSkill.category || ''}
                    onChange={(v) => setEditingSkill({ ...editingSkill, category: v })}
                  />
                  <div>
                    <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Proficiency (%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={editingSkill.proficiency || 85}
                      onChange={(e) => setEditingSkill({ ...editingSkill, proficiency: Number(e.target.value) })}
                      className="focus-ring mt-1.5 h-10 w-full rounded-[8px] border px-3 text-[13px]"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="focus-ring h-10 rounded-[8px] px-4 text-[13px] font-medium"
                      style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSkill(null)}
                      className="h-10 rounded-[8px] border px-3 text-[13px]"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {skills.map((sk) => (
                  <div key={sk.id} className="surface-card flex items-center justify-between rounded-[12px] p-3.5">
                    <div>
                      <p className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        {sk.name}
                      </p>
                      <p className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                        {sk.category} · {sk.proficiency}%
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingSkill(sk)}
                        className="h-8 rounded-[6px] border px-2.5 text-[12px]"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteSkill(sk.id);
                          flash('ok', 'Skill deleted');
                          await loadAllData();
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--negative)' }}
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-3">
              <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                Contact Inbox ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <div className="surface-card rounded-[14px] p-6 text-[14px]" style={{ color: 'var(--text-muted)' }}>
                  No inquiries yet. Messages submitted from the portfolio contact form appear here.
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="surface-card rounded-[14px] p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[15px] font-medium" style={{ color: 'var(--text-primary)' }}>
                          {msg.name}{' '}
                          <span className="font-normal" style={{ color: 'var(--text-muted)' }}>
                            · {msg.email}
                          </span>
                        </p>
                        <p className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          {msg.project_type || 'General'} · {msg.subject || 'No subject'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.toggleMessageRead(msg.id);
                            await loadAllData();
                          }}
                          className="h-8 rounded-[6px] border px-3 text-[12px] font-medium"
                          style={{
                            backgroundColor: msg.is_read ? 'var(--bg-page)' : 'var(--accent-soft)',
                            borderColor: 'var(--border-hairline)',
                            color: msg.is_read ? 'var(--text-secondary)' : 'var(--accent)',
                          }}
                        >
                          {msg.is_read ? 'Mark unread' : 'Mark read'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteMessage(msg.id);
                            flash('ok', 'Message deleted');
                            await loadAllData();
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--negative)' }}
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-[14px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  const res = await api.updatePassword(passwordForm);
                  flash('ok', res.message);
                  setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
                } catch (err) {
                  flash('err', err instanceof Error ? err.message : 'Password update failed');
                } finally {
                  setSaving(false);
                }
              }}
              className="surface-card max-w-lg space-y-4 rounded-[16px] p-5 sm:p-6"
            >
              <h2 className="text-[18px] font-medium" style={{ color: 'var(--text-primary)' }}>
                Change admin password
              </h2>
              <Field
                label="Current password"
                type="password"
                value={passwordForm.current_password}
                onChange={(v) => setPasswordForm({ ...passwordForm, current_password: v })}
              />
              <Field
                label="New password"
                type="password"
                value={passwordForm.password}
                onChange={(v) => setPasswordForm({ ...passwordForm, password: v })}
              />
              <Field
                label="Confirm new password"
                type="password"
                value={passwordForm.password_confirmation}
                onChange={(v) => setPasswordForm({ ...passwordForm, password_confirmation: v })}
              />
              <button
                type="submit"
                disabled={saving}
                className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-[8px] px-4 text-[13px] font-medium"
                style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
              >
                <Save size={14} strokeWidth={1.5} />
                Update password
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  required = false,
  inputClassName = 'h-10 text-[13px]',
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  inputClassName?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative mt-1.5">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`focus-ring w-full rounded-[8px] border pl-3 pr-10 ${inputClassName}`}
        style={{
          backgroundColor: 'var(--bg-page)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="focus-ring absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[6px] transition-colors hover:text-[var(--text-primary)]"
        style={{ color: 'var(--text-muted)' }}
      >
        {visible ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      {type === 'password' ? (
        <PasswordInput value={value} onChange={onChange} placeholder={placeholder} />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="focus-ring mt-1.5 h-10 w-full rounded-[8px] border px-3 text-[13px]"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        />
      )}
    </div>
  );
}
