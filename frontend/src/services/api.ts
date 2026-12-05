import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (detail && typeof detail.message === 'string') return detail.message
    if (error.code === 'ECONNABORTED') return 'The backend took too long to respond. Check that it is running and try again.'
    if (!error.response) return 'Could not reach the QueryPilot backend. Make sure it is running on port 8000.'
  }
  return fallback
}
