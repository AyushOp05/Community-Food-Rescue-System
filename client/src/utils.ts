export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ')

export const formatNumber = (n: number) => n.toLocaleString('en-IN')

export function timeAgo(iso: string): string {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

/** localStorage can throw (private mode, blocked storage), so never trust it blindly. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

export function formatCountdown(expiresAt?: string): { label: string; urgent: boolean; expired: boolean } | null {
  if (!expiresAt) return null
  const diffMs = new Date(expiresAt).getTime() - Date.now()
  if (!Number.isFinite(diffMs)) return null
  if (diffMs <= 0) return { label: 'Expired', urgent: true, expired: true }
  const totalMins = Math.max(1, Math.floor(diffMs / 60_000))
  const hours = Math.floor(totalMins / 60)
  const mins = totalMins % 60
  const timeText = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  return {
    label: `Must pick up in ${timeText}`,
    urgent: totalMins <= 90,
    expired: false,
  }
}

export function formatClockTime(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}
