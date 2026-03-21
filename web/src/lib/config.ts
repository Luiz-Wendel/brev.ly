function normalizeBaseUrl(value: string | undefined, fallback: string) {
  const source = value && value.length > 0 ? value : fallback
  return source.replace(/\/+$/, "")
}

export const config = {
  frontendUrl: normalizeBaseUrl(import.meta.env.VITE_FRONTEND_URL, window.location.origin),
  backendUrl: normalizeBaseUrl(import.meta.env.VITE_BACKEND_URL, "http://localhost:3333"),
}

export function buildShortUrl(shortCode: string) {
  return `${config.frontendUrl}/${shortCode}`
}

export function buildShortUrlLabel(shortCode: string) {
  const normalizedHost = config.frontendUrl.replace(/^https?:\/\//, "")
  return `${normalizedHost}/${shortCode}`
}
