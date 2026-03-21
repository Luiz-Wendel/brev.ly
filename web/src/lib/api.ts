import { config } from "./config"
import { request } from "./http"

export type LinkItem = {
  id: string
  originalUrl: string
  shortCode: string
  accessCount: number
  createdAt: string
}

type ListLinksResponse = {
  links: LinkItem[]
  total: number
  page: number
  pageSize: number
}

type CreateLinkResponse = {
  link: LinkItem
}

type ExportLinksResponse = {
  file: {
    fileName: string
    url: string
  }
}

type LinkResponse = {
  link: LinkItem
}

const apiBase = config.backendUrl

export function listLinks() {
  return request<ListLinksResponse>(`${apiBase}/links?page=1&pageSize=100`)
}

export function createLink(input: { originalUrl: string; shortCode: string }) {
  return request<CreateLinkResponse>(`${apiBase}/links`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  })
}

export function deleteLink(shortCode: string) {
  return request<null>(`${apiBase}/links/${shortCode}`, {
    method: "DELETE",
  })
}

export function exportLinksCsv() {
  return request<ExportLinksResponse>(`${apiBase}/links/export`, {
    method: "POST",
  })
}

export function getLinkByShortCode(shortCode: string) {
  return request<LinkResponse>(`${apiBase}/links/${shortCode}`)
}

export function incrementLinkAccess(shortCode: string) {
  return request<{ link: Pick<LinkItem, "id" | "shortCode" | "accessCount"> }>(`${apiBase}/links/${shortCode}/access`, {
    method: "POST",
  })
}
