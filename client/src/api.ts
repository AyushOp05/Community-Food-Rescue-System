import axios, { isAxiosError, isCancel } from 'axios'
import type {
  AlertEntry,
  AuthUser,
  EatingPlace,
  FeedbackEntry,
  FoodRecord,
  LeaderboardEntry,
  NewRecordInput,
  RecordFilters,
  RecurringSchedule,
  Stats,
  Status,
  UserRole,
} from './types'

// Dev: the Express server (see /server) listens on :5000 and allows this origin via CORS.
// Production (Vercel): the API is served from the same domain under /api.
// Override with VITE_API_URL if the API is hosted somewhere else.
const baseURL: string =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')

export const TOKEN_STORAGE_KEY = 'food-rescue:auth-token'

const http = axios.create({ baseURL, timeout: 8000 })

http.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // ignore storage errors
  }
  return config
})

export { isCancel }

export interface ApiErrorInfo {
  message: string
  /** Per-field messages from a 400 validation response. */
  fieldErrors: Record<string, string>
  /** True when the server could not be reached at all. */
  isNetwork: boolean
}

export function parseError(err: unknown): ApiErrorInfo {
  if (isAxiosError(err)) {
    if (err.response) {
      const data = err.response.data as
        | { error?: string; details?: Record<string, string> }
        | undefined
      return {
        message: data?.error ?? `The server responded with an error (${err.response.status}).`,
        fieldErrors: data?.details ?? {},
        isNetwork: false,
      }
    }
    return {
      message:
        err.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Please try again.'
          : 'Cannot reach the server. Make sure the API is running on port 5000.',
      fieldErrors: {},
      isNetwork: true,
    }
  }
  return {
    message: err instanceof Error ? err.message : 'Something unexpected went wrong.',
    fieldErrors: {},
    isNetwork: false,
  }
}

export async function getHealth(signal?: AbortSignal): Promise<boolean> {
  const { data } = await http.get<{ status: string }>('/health', { signal, timeout: 4000 })
  return data.status === 'ok'
}

export async function getStats(signal?: AbortSignal): Promise<Stats> {
  const { data } = await http.get<Stats>('/stats', { signal })
  return data
}

export async function getRecords(
  filters: RecordFilters,
  signal?: AbortSignal,
): Promise<FoodRecord[]> {
  const { data } = await http.get<{ records: FoodRecord[] }>('/records', {
    params: filters,
    signal,
  })
  return data.records
}

export async function createRecord(input: NewRecordInput): Promise<FoodRecord> {
  const { data } = await http.post<FoodRecord>('/records', input)
  return data
}

export async function updateRecord(
  id: number,
  patch: { status?: Status; upvote?: true; etaMinutes?: number; otp?: string },
): Promise<FoodRecord> {
  const { data } = await http.patch<FoodRecord>(`/records/${id}/status`, patch)
  return data
}

export async function getFeedback(signal?: AbortSignal): Promise<FeedbackEntry[]> {
  const { data } = await http.get<{ feedback: FeedbackEntry[] }>('/feedback', { signal })
  return data.feedback
}

export async function createFeedback(input: {
  name: string
  rating: number
  comment: string
}): Promise<FeedbackEntry> {
  const { data } = await http.post<FeedbackEntry>('/feedback', input)
  return data
}

export async function loginUser(input: {
  email: string
  password: string
}): Promise<{ token: string; user: AuthUser }> {
  const { data } = await http.post<{ token: string; user: AuthUser }>('/auth/login', input)
  return data
}

export async function registerUser(input: {
  name: string
  email: string
  password: string
  role: UserRole
  organization?: string
}): Promise<{ token: string; user: AuthUser }> {
  const { data } = await http.post<{ token: string; user: AuthUser }>('/auth/register', input)
  return data
}

export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  const { data } = await http.get<{ user: AuthUser }>('/auth/me', { signal })
  return data.user
}

export async function getPlaces(signal?: AbortSignal): Promise<EatingPlace[]> {
  const { data } = await http.get<{ places: EatingPlace[] }>('/places', { signal })
  return data.places
}

export async function createPlace(input: {
  name: string
  address: string
  openHours: string
  lat: number
  lng: number
  capacityServings?: number
}): Promise<EatingPlace> {
  const { data } = await http.post<EatingPlace>('/places', input)
  return data
}

export async function getAlerts(signal?: AbortSignal): Promise<AlertEntry[]> {
  const { data } = await http.get<{ alerts: AlertEntry[] }>('/alerts', { signal })
  return data.alerts
}

export async function getLeaderboard(signal?: AbortSignal): Promise<LeaderboardEntry[]> {
  const { data } = await http.get<{ leaders: LeaderboardEntry[] }>('/leaderboard', { signal })
  return data.leaders
}

export async function getRecurring(signal?: AbortSignal): Promise<RecurringSchedule[]> {
  const { data } = await http.get<{ schedules: RecurringSchedule[] }>('/recurring', { signal })
  return data.schedules
}

export async function createRecurring(input: {
  donorName: string
  category: string
  frequency: string
  windowTime: string
  servings: number
  location: string
}): Promise<RecurringSchedule> {
  const { data } = await http.post<RecurringSchedule>('/recurring', input)
  return data
}
