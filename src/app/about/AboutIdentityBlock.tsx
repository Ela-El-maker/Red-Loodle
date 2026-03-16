import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import { getSiteSettings } from '@/lib/settings/repository';
import type { SiteIdentity } from '@/lib/settings/types';

function getInitials(fullName: string): string {
  const value = fullName
    .split(' ')
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => name[0]?.toUpperCase())
    .join('');
  return value.slice(0, 2) || 'JV';
}

async function loadIdentity(): Promise<SiteIdentity> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_SITE_SETTINGS.identity;
  }

  try {
    const settings = await getSiteSettings();
    return settings.identity;
  } catch {
    return DEFAULT_SITE_SETTINGS.identity;
  }
}

export default async function AboutIdentityBlock() {
  const identity = await loadIdentity();
  const initials = getInitials(identity.fullName);

  return (
    <section className="mb-20 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-start">
      <div className="w-24 h-24 border-2 border-indigo/40 flex items-center justify-center flex-shrink-0 overflow-hidden bg-[#0A0A0A]">
        {identity.avatarUrl ? (
          <img
            src={identity.avatarUrl}
            alt={identity.fullName || 'Avatar'}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-mono text-2xl font-bold text-indigo-bright tracking-widest">
            {initials}
          </span>
        )}
      </div>

      <div>
        <p className="section-label mb-4">// identity</p>
        {identity.fullName ? (
          <h2 className="font-mono font-bold text-raw-white text-xl tracking-tight mb-1">
            {identity.fullName}
          </h2>
        ) : null}
        {identity.titleRole ? (
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-indigo-bright mb-4">
            {identity.titleRole}
          </p>
        ) : null}
        <p className="font-sans text-muted text-base leading-8 mb-4">
          {identity.shortBio}
        </p>
        {identity.extendedBio ? (
          <p className="font-sans text-muted text-base leading-8">
            {identity.extendedBio}
          </p>
        ) : null}
      </div>
    </section>
  );
}
