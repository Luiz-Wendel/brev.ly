export class ApiError extends Error {
  public readonly status: number
  public readonly payload: unknown

  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.status = status
    this.payload = payload
  }
}

type RequestWithTimeout = RequestInit & {
  timeoutMs?: number
}

export async function request<T>(input: RequestInfo | URL, init?: RequestWithTimeout): Promise<T> {
  const { timeoutMs, ...requestInit } = init ?? {}
  const controller = new AbortController()
  const timeoutId =
    timeoutMs && timeoutMs > 0
      ? window.setTimeout(() => {
          controller.abort()
        }, timeoutMs)
      : undefined

  let response: Response
  try {
    response = await fetch(input, {
      ...requestInit,
      signal: controller.signal,
    })
  } catch (error) {
    if (timeoutId) {
      window.clearTimeout(timeoutId)
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("Request timeout", 408, null)
    }

    throw error
  }

  if (timeoutId) {
    window.clearTimeout(timeoutId)
  }

  const contentType = response.headers.get("content-type")
  const isJson = contentType?.includes("application/json")
  const payload = isJson ? await response.json() : null

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String(payload.message)
        : "Request failed"

    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}
