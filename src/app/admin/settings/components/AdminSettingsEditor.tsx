'use client';

import { useRef, useState } from 'react';

import {
  resetSettingsToDefaultsAction,
  saveAdminCredentialsSettingsAction,
  saveAdminProfileSettingsAction,
  saveDisplayPreferencesSettingsAction,
  saveFooterLinksSettingsAction,
  saveSiteInfoSettingsAction,
  saveSocialLinksSettingsAction,
  saveVisibilityDefaultsSettingsAction,
} from '@/app/admin/settings/actions';
import type {
  FooterLink,
  ProjectsPerPage,
  SiteLabelSettings,
  SiteSettingsDocument,
  SocialLink,
  SortOrder,
} from '@/lib/settings/types';

function SettingsSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-zinc border border-indigo/10 rounded-brutal overflow-hidden">
      <div className="px-5 py-4 border-b border-indigo/10">
        <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">
          {title}
        </span>
        {subtitle ? (
          <p className="font-mono text-[10px] text-muted mt-1">{subtitle}</p>
        ) : null}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function SettingsInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
      />
    </div>
  );
}

function SettingsTextarea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-1.5">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors resize-y placeholder:text-zinc-lighter"
      />
    </div>
  );
}

function SettingsSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="block font-mono text-[10px] tracking-[0.25em] uppercase text-muted mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors appearance-none cursor-pointer"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function SaveButton({
  onClick,
  saved,
  disabled,
}: {
  onClick: () => void;
  saved?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="pt-2">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`px-5 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal transition-all duration-300 disabled:opacity-50 ${
          saved
            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
            : 'bg-indigo hover:bg-indigo-bright text-white border border-transparent'
        }`}
      >
        {saved ? 'Saved' : 'Save Changes'}
      </button>
    </div>
  );
}

function AvatarPreview({ url, fallback }: { url: string; fallback: string }) {
  return (
    <div className="w-20 h-20 border-2 border-indigo/40 flex items-center justify-center bg-[#0A0A0A] overflow-hidden shrink-0">
      {url ? (
        <img src={url} alt="Avatar preview" className="w-full h-full object-cover" />
      ) : (
        <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-lighter">
          {fallback}
        </span>
      )}
    </div>
  );
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function AdminSettingsEditor({
  initialSettings,
  initialAdminEmail,
}: {
  initialSettings: SiteSettingsDocument;
  initialAdminEmail: string;
}) {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(initialSettings.socialLinks);
  const [socialSaved, setSocialSaved] = useState(false);

  const [footerLinks, setFooterLinks] = useState<FooterLink[]>(initialSettings.footerLinks);
  const [footerSaved, setFooterSaved] = useState(false);

  const [adminDisplayName, setAdminDisplayName] = useState(
    initialSettings.adminProfile.displayName
  );
  const [adminHandle, setAdminHandle] = useState(initialSettings.adminProfile.handle);
  const [adminAvatarUrl, setAdminAvatarUrl] = useState(
    initialSettings.adminProfile.avatarUrl
  );
  const [adminSaved, setAdminSaved] = useState(false);

  const [siteName, setSiteName] = useState(initialSettings.siteInfo.siteName);
  const [tagline, setTagline] = useState(initialSettings.siteInfo.tagline);
  const [about, setAbout] = useState(initialSettings.siteInfo.aboutText);
  const [faviconUrl, setFaviconUrl] = useState(initialSettings.siteInfo.faviconUrl);
  const [appIconUrl, setAppIconUrl] = useState(initialSettings.siteInfo.appIconUrl);
  const [siteLabels, setSiteLabels] = useState<SiteLabelSettings>(
    initialSettings.siteInfo.labels
  );
  const [siteInfoSaved, setSiteInfoSaved] = useState(false);

  const [sortOrder, setSortOrder] = useState(
    initialSettings.displayPreferences.sortOrder
  );
  const [projectsPerPage, setProjectsPerPage] = useState(
    initialSettings.displayPreferences.projectsPerPage
  );
  const [displaySaved, setDisplaySaved] = useState(false);

  const [defaultVisibility, setDefaultVisibility] = useState(
    initialSettings.visibilityDefaults.defaultNewProjectVisibility
  );
  const [visibilitySaved, setVisibilitySaved] = useState(false);

  const [loginEmail, setLoginEmail] = useState(initialAdminEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [credentialsSaved, setCredentialsSaved] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [globalMessage, setGlobalMessage] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isUploadingAdminAvatar, setIsUploadingAdminAvatar] = useState(false);
  const adminFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const faviconFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingAppIcon, setIsUploadingAppIcon] = useState(false);
  const appIconFileInputRef = useRef<HTMLInputElement | null>(null);

  function flashSaved(
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    timeoutMs = 1800
  ) {
    setter(true);
    setTimeout(() => setter(false), timeoutMs);
  }

  function showMessage(type: 'success' | 'error', message: string) {
    setGlobalMessage({ type, message });
    setTimeout(() => {
      setGlobalMessage((current) => (current?.message === message ? null : current));
    }, 3000);
  }

  async function withSaveState(task: () => Promise<void>) {
    setIsSaving(true);
    try {
      await task();
    } finally {
      setIsSaving(false);
    }
  }

  function applySettings(settings: SiteSettingsDocument) {
    setSocialLinks(settings.socialLinks);
    setFooterLinks(settings.footerLinks);

    setAdminDisplayName(settings.adminProfile.displayName);
    setAdminHandle(settings.adminProfile.handle);
    setAdminAvatarUrl(settings.adminProfile.avatarUrl);

    setSiteName(settings.siteInfo.siteName);
    setTagline(settings.siteInfo.tagline);
    setAbout(settings.siteInfo.aboutText);
    setFaviconUrl(settings.siteInfo.faviconUrl);
    setAppIconUrl(settings.siteInfo.appIconUrl);
    setSiteLabels(settings.siteInfo.labels);

    setSortOrder(settings.displayPreferences.sortOrder);
    setProjectsPerPage(settings.displayPreferences.projectsPerPage);
    setDefaultVisibility(settings.visibilityDefaults.defaultNewProjectVisibility);
  }

  async function uploadSettingsImageFile(params: {
    file: File;
    applyUrl: (url: string) => void;
    setUploading: (value: boolean) => void;
    kind: 'settings-avatar' | 'settings-favicon' | 'settings-app-icon';
    invalidTypeMessage: string;
    successMessage: string;
  }) {
    if (!params.file.type.startsWith('image/')) {
      showMessage('error', params.invalidTypeMessage);
      return;
    }

    params.setUploading(true);
    try {
      const presignResponse = await fetch('/api/uploads/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: params.file.name,
          contentType: params.file.type || 'application/octet-stream',
          kind: params.kind,
        }),
      });

      const presign = (await presignResponse.json()) as {
        error?: string;
        key?: string;
        publicUrl?: string;
        uploadUrl?: string;
        headers?: Record<string, string>;
      };

      if (!presignResponse.ok || !presign.uploadUrl) {
        throw new Error(presign.error || 'Failed to create upload URL.');
      }

      const uploadResponse = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: presign.headers ?? { 'Content-Type': params.file.type },
        body: params.file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload "${params.file.name}" to storage.`);
      }
      const uploaded = (await uploadResponse.json().catch(() => ({}))) as {
        publicUrl?: string;
      };
      const resolvedPublicUrl = uploaded.publicUrl ?? presign.publicUrl;
      if (!resolvedPublicUrl) {
        throw new Error('Storage upload did not return a public URL.');
      }

      params.applyUrl(resolvedPublicUrl);
      showMessage('success', params.successMessage);
    } catch (error) {
      showMessage(
        'error',
        error instanceof Error ? error.message : 'Image upload failed.'
      );
    } finally {
      params.setUploading(false);
    }
  }

  async function saveSocial() {
    await withSaveState(async () => {
      const result = await saveSocialLinksSettingsAction(socialLinks);
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save social links.');
        return;
      }
      flashSaved(setSocialSaved);
      showMessage('success', 'Social links saved.');
    });
  }

  async function saveFooter() {
    await withSaveState(async () => {
      const result = await saveFooterLinksSettingsAction(footerLinks);
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save footer links.');
        return;
      }
      flashSaved(setFooterSaved);
      showMessage('success', 'Footer links saved.');
    });
  }

  async function saveAdminProfile() {
    await withSaveState(async () => {
      const result = await saveAdminProfileSettingsAction({
        displayName: adminDisplayName,
        handle: adminHandle,
        avatarUrl: adminAvatarUrl,
      });
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save admin profile.');
        return;
      }
      flashSaved(setAdminSaved);
      showMessage('success', 'Admin profile saved.');
    });
  }

  async function saveSiteInfo() {
    await withSaveState(async () => {
      const result = await saveSiteInfoSettingsAction({
        siteName,
        tagline,
        aboutText: about,
        faviconUrl,
        appIconUrl,
        labels: siteLabels,
      });
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save site info.');
        return;
      }
      flashSaved(setSiteInfoSaved);
      showMessage('success', 'Site info saved.');
    });
  }

  async function saveDisplayPreferences() {
    await withSaveState(async () => {
      const result = await saveDisplayPreferencesSettingsAction({
        sortOrder,
        projectsPerPage,
      });
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save display preferences.');
        return;
      }
      flashSaved(setDisplaySaved);
      showMessage('success', 'Display preferences saved.');
    });
  }

  async function saveVisibilityDefaults() {
    await withSaveState(async () => {
      const result = await saveVisibilityDefaultsSettingsAction({
        defaultNewProjectVisibility: defaultVisibility,
      });
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to save visibility defaults.');
        return;
      }
      flashSaved(setVisibilitySaved);
      showMessage('success', 'Visibility defaults saved.');
    });
  }

  async function saveAdminCredentials() {
    await withSaveState(async () => {
      const result = await saveAdminCredentialsSettingsAction({
        loginEmail,
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      if (!result.ok) {
        showMessage('error', result.error || 'Failed to update admin credentials.');
        return;
      }

      setLoginEmail(result.data.loginEmail);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      flashSaved(setCredentialsSaved);
      showMessage(
        'success',
        result.data.requireRelogin
          ? 'Credentials updated. Sign out and sign in with the new login.'
          : 'No credential changes detected.'
      );
    });
  }

  function updateSocial(id: string, field: keyof SocialLink, value: string) {
    setSocialLinks((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function removeSocial(id: string) {
    setSocialLinks((prev) => prev.filter((row) => row.id !== id));
  }

  function addSocial() {
    setSocialLinks((prev) => [...prev, { id: uid(), platform: '', url: '', label: '' }]);
  }

  function updateFooter(id: string, field: keyof FooterLink, value: string) {
    setFooterLinks((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function removeFooter(id: string) {
    setFooterLinks((prev) => prev.filter((row) => row.id !== id));
  }

  function addFooter() {
    setFooterLinks((prev) => [...prev, { id: uid(), label: '', url: '', section: 'Other' }]);
  }

  function updateSiteLabel(key: keyof SiteLabelSettings, value: string) {
    setSiteLabels((current) => ({ ...current, [key]: value }));
  }

  async function resetDefaults() {
    await withSaveState(async () => {
      const result = await resetSettingsToDefaultsAction();
      if (!result.ok) {
        showMessage('error', result.error || 'Failed to reset settings.');
        return;
      }
      applySettings(result.data);
      showMessage('success', 'Settings reset to defaults.');
    });
  }

  function exportSettings() {
    const data = {
      identity: initialSettings.identity,
      socialLinks,
      footerLinks,
      adminProfile: {
        displayName: adminDisplayName,
        handle: adminHandle,
        avatarUrl: adminAvatarUrl,
      },
      siteInfo: {
        siteName,
        tagline,
        aboutText: about,
        faviconUrl,
        appIconUrl,
        labels: siteLabels,
      },
      displayPreferences: { sortOrder, projectsPerPage },
      visibilityDefaults: {
        defaultNewProjectVisibility: defaultVisibility,
      },
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `redloodle-settings-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
          CONFIGURATION
        </div>
        <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
          Settings
        </h1>
      </div>

      {globalMessage ? (
        <div
          className={`rounded-brutal border px-4 py-3 font-mono text-[11px] ${
            globalMessage.type === 'error'
              ? 'border-red-500/40 text-red-400 bg-red-500/10'
              : 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
          }`}
        >
          {globalMessage.message}
        </div>
      ) : null}

      <SettingsSection title="Social Links" subtitle="Displayed in the public footer.">
        <div className="space-y-3">
          {socialLinks.map((link) => (
            <div key={link.id} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  Platform
                </label>
                <input
                  value={link.platform}
                  onChange={(event) => updateSocial(link.id, 'platform', event.target.value)}
                  placeholder="GitHub"
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  URL
                </label>
                <input
                  value={link.url}
                  onChange={(event) => updateSocial(link.id, 'url', event.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  Display Label
                </label>
                <input
                  value={link.label}
                  onChange={(event) => updateSocial(link.id, 'label', event.target.value)}
                  placeholder="GitHub"
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
                />
              </div>
              <button
                onClick={() => removeSocial(link.id)}
                className="font-mono text-[11px] text-red-400/60 hover:text-red-400 transition-colors px-2 py-2 border border-transparent hover:border-red-500/30 rounded-brutal"
              >
                x
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addSocial}
          className="font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white border border-indigo/30 hover:border-indigo/60 px-3 py-2 rounded-brutal transition-colors"
        >
          + Add Social Link
        </button>
        <SaveButton onClick={() => void saveSocial()} saved={socialSaved} disabled={isSaving} />
      </SettingsSection>

      <SettingsSection title="Footer Links" subtitle="Footer navigation groups for public pages.">
        <div className="space-y-3">
          {footerLinks.map((link) => (
            <div key={link.id} className="grid grid-cols-[1fr_1fr_auto_auto] gap-2 items-end">
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  Label
                </label>
                <input
                  value={link.label}
                  onChange={(event) => updateFooter(link.id, 'label', event.target.value)}
                  placeholder="Archive"
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  URL
                </label>
                <input
                  value={link.url}
                  onChange={(event) => updateFooter(link.id, 'url', event.target.value)}
                  placeholder="/archive"
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
                />
              </div>
              <div>
                <label className="block font-mono text-[9px] tracking-[0.2em] uppercase text-muted mb-1">
                  Section
                </label>
                <select
                  value={link.section}
                  onChange={(event) =>
                    updateFooter(link.id, 'section', event.target.value)
                  }
                  className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-xs px-2.5 py-2 rounded-brutal outline-none focus:border-indigo transition-colors appearance-none cursor-pointer"
                >
                  <option>Explore</option>
                  <option>System</option>
                  <option>Other</option>
                </select>
              </div>
              <button
                onClick={() => removeFooter(link.id)}
                className="font-mono text-[11px] text-red-400/60 hover:text-red-400 transition-colors px-2 py-2 border border-transparent hover:border-red-500/30 rounded-brutal mb-0"
              >
                x
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addFooter}
          className="font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white border border-indigo/30 hover:border-indigo/60 px-3 py-2 rounded-brutal transition-colors"
        >
          + Add Footer Link
        </button>
        <SaveButton onClick={() => void saveFooter()} saved={footerSaved} disabled={isSaving} />
      </SettingsSection>

      <SettingsSection title="Admin Profile" subtitle="Sidebar identity for the admin console.">
        <div className="flex items-start gap-4">
          <AvatarPreview url={adminAvatarUrl} fallback="ADMIN" />
          <div className="flex-1 space-y-3">
            <SettingsInput
              label="Display Name"
              value={adminDisplayName}
              onChange={setAdminDisplayName}
              placeholder="You"
            />
            <SettingsInput
              label="Admin Handle"
              value={adminHandle}
              onChange={setAdminHandle}
              placeholder="Admin"
            />
          </div>
        </div>
        <SettingsInput
          label="Admin Avatar URL"
          value={adminAvatarUrl}
          onChange={setAdminAvatarUrl}
          placeholder="https://example.com/admin-avatar.jpg or /uploads/..."
        />
        <div className="border border-indigo/10 rounded-brutal p-3 space-y-3">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter">
            Avatar Media
          </div>
          <div className="flex justify-end">
            <input
              ref={adminFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void uploadSettingsImageFile({
                  file,
                  applyUrl: setAdminAvatarUrl,
                  setUploading: setIsUploadingAdminAvatar,
                  kind: 'settings-avatar',
                  invalidTypeMessage: 'Only image files can be used as avatars.',
                  successMessage: 'Avatar uploaded. Save settings to apply it.',
                });
                event.currentTarget.value = '';
              }}
            />
            <button
              type="button"
              disabled={isUploadingAdminAvatar}
              onClick={() => adminFileInputRef.current?.click()}
              className="px-4 py-2 border border-indigo/35 rounded-brutal font-mono text-[11px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10 transition-colors disabled:opacity-50"
            >
              {isUploadingAdminAvatar ? 'Uploading...' : 'Upload Avatar'}
            </button>
          </div>
        </div>
        <SaveButton onClick={() => void saveAdminProfile()} saved={adminSaved} disabled={isSaving} />
      </SettingsSection>

      <SettingsSection
        title="Admin Access"
        subtitle="Manage dashboard login email and password."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SettingsInput
            label="Login Email"
            value={loginEmail}
            onChange={setLoginEmail}
            placeholder="you@gmail.com"
            type="email"
          />
          <SettingsInput
            label="Current Password"
            value={currentPassword}
            onChange={setCurrentPassword}
            type="password"
          />
          <SettingsInput
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            type="password"
            placeholder="Leave blank to keep current password"
          />
          <SettingsInput
            label="Confirm New Password"
            value={confirmNewPassword}
            onChange={setConfirmNewPassword}
            type="password"
          />
        </div>
        <div className="font-mono text-[10px] text-muted">
          Forgot-password verification codes are sent to this login email.
        </div>
        <SaveButton
          onClick={() => void saveAdminCredentials()}
          saved={credentialsSaved}
          disabled={isSaving}
        />
      </SettingsSection>

      <SettingsSection title="Site Info">
        <SettingsInput label="Site Name" value={siteName} onChange={setSiteName} placeholder="Redloodle" />
        <SettingsInput
          label="Tagline"
          value={tagline}
          onChange={setTagline}
          placeholder="Documentation-first portfolio system"
        />
        <SettingsInput
          label="Favicon URL"
          value={faviconUrl}
          onChange={setFaviconUrl}
          placeholder="/favicon.ico or https://..."
        />
        <SettingsInput
          label="App Icon URL"
          value={appIconUrl}
          onChange={setAppIconUrl}
          placeholder="/icon-512.png or https://..."
        />
        <div className="border border-indigo/10 rounded-brutal p-3 space-y-3">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-lighter">
            Site Icon Media
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="font-mono text-[10px] text-muted uppercase tracking-[0.15em]">
                Favicon Preview
              </div>
              <div className="w-12 h-12 border border-zinc-light/40 rounded-brutal bg-[#0A0A0A] flex items-center justify-center overflow-hidden">
                {faviconUrl ? (
                  <img src={faviconUrl} alt="Favicon preview" className="w-8 h-8 object-contain" />
                ) : (
                  <span className="font-mono text-[10px] text-zinc-lighter">N/A</span>
                )}
              </div>
              <input
                ref={faviconFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void uploadSettingsImageFile({
                    file,
                    applyUrl: setFaviconUrl,
                    setUploading: setIsUploadingFavicon,
                    kind: 'settings-favicon',
                    invalidTypeMessage: 'Only image files can be used for the favicon.',
                    successMessage: 'Favicon uploaded. Save settings to apply it.',
                  });
                  event.currentTarget.value = '';
                }}
              />
              <button
                type="button"
                disabled={isUploadingFavicon}
                onClick={() => faviconFileInputRef.current?.click()}
                className="px-4 py-2 border border-indigo/35 rounded-brutal font-mono text-[11px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10 transition-colors disabled:opacity-50"
              >
                {isUploadingFavicon ? 'Uploading...' : 'Upload Favicon'}
              </button>
            </div>
            <div className="space-y-2">
              <div className="font-mono text-[10px] text-muted uppercase tracking-[0.15em]">
                App Icon Preview
              </div>
              <div className="w-16 h-16 border border-zinc-light/40 rounded-brutal bg-[#0A0A0A] flex items-center justify-center overflow-hidden">
                {appIconUrl ? (
                  <img src={appIconUrl} alt="App icon preview" className="w-full h-full object-contain" />
                ) : (
                  <span className="font-mono text-[10px] text-zinc-lighter">N/A</span>
                )}
              </div>
              <input
                ref={appIconFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void uploadSettingsImageFile({
                    file,
                    applyUrl: setAppIconUrl,
                    setUploading: setIsUploadingAppIcon,
                    kind: 'settings-app-icon',
                    invalidTypeMessage: 'Only image files can be used for the app icon.',
                    successMessage: 'App icon uploaded. Save settings to apply it.',
                  });
                  event.currentTarget.value = '';
                }}
              />
              <button
                type="button"
                disabled={isUploadingAppIcon}
                onClick={() => appIconFileInputRef.current?.click()}
                className="px-4 py-2 border border-indigo/35 rounded-brutal font-mono text-[11px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10 transition-colors disabled:opacity-50"
              >
                {isUploadingAppIcon ? 'Uploading...' : 'Upload App Icon'}
              </button>
            </div>
          </div>
        </div>
        <SettingsTextarea label="About Text" value={about} onChange={setAbout} rows={4} />
        <div className="border border-indigo/10 rounded-brutal p-3 space-y-3">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-indigo-bright">
            Public Labels
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SettingsInput
              label="Brand Text"
              value={siteLabels.publicBrandText}
              onChange={(value) => updateSiteLabel('publicBrandText', value)}
              placeholder="Redloodle"
            />
            <SettingsInput
              label="Contact Button Label"
              value={siteLabels.publicContactButtonLabel}
              onChange={(value) => updateSiteLabel('publicContactButtonLabel', value)}
              placeholder="contact_me"
            />
            <SettingsInput
              label="Nav Home Label"
              value={siteLabels.publicNavHomeLabel}
              onChange={(value) => updateSiteLabel('publicNavHomeLabel', value)}
              placeholder="home"
            />
            <SettingsInput
              label="Nav Archive Label"
              value={siteLabels.publicNavArchiveLabel}
              onChange={(value) => updateSiteLabel('publicNavArchiveLabel', value)}
              placeholder="archive"
            />
            <SettingsInput
              label="Nav Tags Label"
              value={siteLabels.publicNavTagsLabel}
              onChange={(value) => updateSiteLabel('publicNavTagsLabel', value)}
              placeholder="tags"
            />
            <SettingsInput
              label="Nav Reflections Label"
              value={siteLabels.publicNavReflectionsLabel}
              onChange={(value) => updateSiteLabel('publicNavReflectionsLabel', value)}
              placeholder="reflections"
            />
            <SettingsInput
              label="Nav About Label"
              value={siteLabels.publicNavAboutLabel}
              onChange={(value) => updateSiteLabel('publicNavAboutLabel', value)}
              placeholder="about"
            />
            <SettingsInput
              label="Nav Contact Label"
              value={siteLabels.publicNavContactLabel}
              onChange={(value) => updateSiteLabel('publicNavContactLabel', value)}
              placeholder="contact"
            />
          </div>
          <SettingsTextarea
            label="Reflections Footer Note"
            value={siteLabels.publicReflectionsNote}
            onChange={(value) => updateSiteLabel('publicReflectionsNote', value)}
            rows={3}
            placeholder="// {siteName} reflections are process notes..."
          />
        </div>
        <div className="border border-indigo/10 rounded-brutal p-3 space-y-3">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-indigo-bright">
            Admin Labels
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <SettingsInput
              label="Admin Brand Text"
              value={siteLabels.adminBrandText}
              onChange={(value) => updateSiteLabel('adminBrandText', value)}
              placeholder="Redloodle"
            />
            <SettingsInput
              label="Admin Console Label"
              value={siteLabels.adminConsoleLabel}
              onChange={(value) => updateSiteLabel('adminConsoleLabel', value)}
              placeholder="Admin Console"
            />
            <SettingsInput
              label="Admin View Site Label"
              value={siteLabels.adminViewSiteLabel}
              onChange={(value) => updateSiteLabel('adminViewSiteLabel', value)}
              placeholder="View Site"
            />
            <SettingsInput
              label="Admin Sign Out Label"
              value={siteLabels.adminSignOutLabel}
              onChange={(value) => updateSiteLabel('adminSignOutLabel', value)}
              placeholder="Sign Out"
            />
            <SettingsInput
              label="Admin Login Title"
              value={siteLabels.adminLoginTitle}
              onChange={(value) => updateSiteLabel('adminLoginTitle', value)}
              placeholder="Redloodle"
            />
            <SettingsInput
              label="Admin Login Subtitle"
              value={siteLabels.adminLoginSubtitle}
              onChange={(value) => updateSiteLabel('adminLoginSubtitle', value)}
              placeholder="Admin Login"
            />
          </div>
        </div>
        <SaveButton onClick={() => void saveSiteInfo()} saved={siteInfoSaved} disabled={isSaving} />
      </SettingsSection>

      <SettingsSection title="Display Preferences">
        <SettingsSelect
          label="Default Sort Order"
          value={sortOrder}
          onChange={(value) => setSortOrder(value as SortOrder)}
          options={['Newest First', 'Oldest First', 'Alphabetical (A-Z)', 'Alphabetical (Z-A)', 'Status']}
        />
        <SettingsSelect
          label="Projects Per Page"
          value={projectsPerPage}
          onChange={(value) => setProjectsPerPage(value as ProjectsPerPage)}
          options={['6', '9', '12', '18', '24', 'All']}
        />
        <SaveButton onClick={() => void saveDisplayPreferences()} saved={displaySaved} disabled={isSaving} />
      </SettingsSection>

      <SettingsSection title="Visibility Defaults">
        <SettingsSelect
          label="Default New Project Visibility"
          value={defaultVisibility}
          onChange={(value) =>
            setDefaultVisibility(value as 'Public' | 'Draft' | 'Private')
          }
          options={['Public', 'Draft', 'Private']}
        />
        <div className="font-mono text-[10px] text-muted">
          New projects will default to{' '}
          <span className="text-raw-white">{defaultVisibility}</span>.
        </div>
        <SaveButton onClick={() => void saveVisibilityDefaults()} saved={visibilitySaved} disabled={isSaving} />
      </SettingsSection>

      <div className="border border-red-500/20 rounded-brutal overflow-hidden">
        <div className="px-5 py-4 bg-red-500/5 border-b border-red-500/20">
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-red-400">
            Danger Zone
          </span>
        </div>
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between p-4 border border-zinc-light/20 rounded-brutal">
            <div>
              <div className="font-mono text-[11px] text-raw-white">Export Settings</div>
              <div className="font-mono text-[10px] text-muted mt-0.5">
                Download current settings as JSON.
              </div>
            </div>
            <button
              onClick={exportSettings}
              className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-zinc-light/40 text-muted rounded-brutal hover:border-indigo/40 hover:text-raw-white transition-colors"
            >
              Export
            </button>
          </div>
          <div className="flex items-center justify-between p-4 border border-amber-500/20 rounded-brutal bg-amber-500/5">
            <div>
              <div className="font-mono text-[11px] text-amber-400">Reset Settings</div>
              <div className="font-mono text-[10px] text-muted mt-0.5">
                Restore settings to defaults.
              </div>
            </div>
            <button
              onClick={() => void resetDefaults()}
              disabled={isSaving}
              className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-amber-500/40 text-amber-400 rounded-brutal hover:bg-amber-500/10 transition-colors disabled:opacity-50"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
