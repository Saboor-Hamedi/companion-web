export type DesktopPlatform = 'macos' | 'windows' | 'linux' | 'web';

export interface DesktopEnvironmentInfo {
  platform: DesktopPlatform;
  arch: string;
  modifierKey: '⌘' | 'Ctrl';
  tauriVersion: string | null;
  appVersion: string;
  isDesktop: boolean;
}

export interface PendingDesktopUpdate {
  version: string;
  currentVersion: string;
  notes: string;
  pubDate: string;
  filePath: string;
  fileName: string;
}

export interface DesktopUpdateCheckResult {
  status: 'up-to-date' | 'downloading' | 'ready' | 'error';
  currentVersion: string;
  latestVersion: string | null;
  notes: string | null;
  pending: PendingDesktopUpdate | null;
  error: string | null;
}

export const APP_VERSION = '1.0.0';

/** Web build never runs inside Tauri. */
export function isTauriRuntime(): boolean {
  return false;
}

export function detectPlatformSync(): DesktopPlatform {
  if (typeof navigator === 'undefined') return 'web';
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const raw = (nav.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
  if (raw.includes('mac') || raw.includes('darwin')) return 'macos';
  if (raw.includes('win')) return 'windows';
  if (raw.includes('linux') || raw.includes('x11')) return 'linux';
  return 'web';
}

export function getModifierKeyLabel(platform?: DesktopPlatform): '⌘' | 'Ctrl' {
  const target = platform ?? detectPlatformSync();
  return target === 'macos' ? '⌘' : 'Ctrl';
}

export function resolveApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  return configured || '';
}

export async function getDesktopEnvironment(): Promise<DesktopEnvironmentInfo> {
  const platform = detectPlatformSync();
  return {
    platform,
    arch: 'browser',
    modifierKey: getModifierKeyLabel(platform),
    tauriVersion: null,
    appVersion: APP_VERSION,
    isDesktop: false,
  };
}

export async function getPendingDesktopUpdate(): Promise<PendingDesktopUpdate | null> {
  return null;
}

export async function checkForDesktopUpdates(): Promise<DesktopUpdateCheckResult> {
  return {
    status: 'up-to-date',
    currentVersion: APP_VERSION,
    latestVersion: APP_VERSION,
    notes: null,
    pending: null,
    error: null,
  };
}

export async function installDownloadedDesktopUpdate(_filePath: string): Promise<boolean> {
  return false;
}

export async function setDesktopWindowTitle(title: string): Promise<void> {
  if (typeof document !== 'undefined') {
    document.title = title;
  }
}

export async function toggleMaximizeDesktopWindow(): Promise<void> {}
export async function minimizeDesktopWindow(): Promise<void> {}
export async function closeDesktopWindow(): Promise<void> {}

export async function openExternalLink(url: string): Promise<boolean> {
  const trimmed = url.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return false;
  }

  if (typeof document !== 'undefined') {
    const anchor = document.createElement('a');
    anchor.href = parsed.toString();
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return true;
  }

  return false;
}

export interface DesktopMenuHandlers {
  onNavigate: (route: string) => void;
  onOpenCommandPalette: () => void;
  onNewArticle: () => void;
  onToggleTheme: () => void;
  onCheckUpdates?: () => void;
  onUpdateReady?: (update: PendingDesktopUpdate) => void;
}

export async function subscribeDesktopMenuEvents(
  _handlers: DesktopMenuHandlers
): Promise<() => void> {
  return () => {};
}
