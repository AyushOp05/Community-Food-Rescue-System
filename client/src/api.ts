import axios, { isAxiosError, isCancel } from 'axios'
import type {
  FeedbackEntry,
  FoodRecord,
  NewRecordInput,
  RecordFilters,
  Stats,
  Status,
} from './types'

// Dev: the Express server (see /server) listens on :5000 and allows this origin via CORS.
// Production (Vercel): the API is served from the same domain under /api.
// Override with VITE_API_URL if the API is hosted somewhere else.
const baseURL: string =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')

const http = axios.create({ baseURL, timeout: 8000 })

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
  patch: { status?: Status; upvote?: true },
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
