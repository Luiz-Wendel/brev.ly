export class ApiError extends Error {
  public readonly status: number
  public readonly payload: unknown

  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.status = status
    this.payload = payload
  }
}

export async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init)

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
