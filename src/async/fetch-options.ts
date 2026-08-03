import { resolveMapResponse } from "./map-response"
import type { ApnaSelectOption } from "../types"

export type FetchOptionsParams = {
  url: string
  method?: "GET" | "POST"
  headers?: Record<string, string>
  body?: Record<string, unknown>
  search?: string
  searchMode?: "client" | "server"
  searchParam?: string
  mapResponse?: (data: unknown) => ApnaSelectOption[]
  signal?: AbortSignal
}

export async function fetchOptions({
  url,
  method = "GET",
  headers,
  body,
  search = "",
  searchMode = "client",
  searchParam = "search",
  mapResponse,
  signal,
}: FetchOptionsParams): Promise<ApnaSelectOption[]> {
  const mapper = resolveMapResponse(mapResponse)
  let requestUrl = url
  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  }

  const requestInit: RequestInit = {
    method,
    headers: requestHeaders,
    signal,
  }

  if (method === "GET" && searchMode === "server" && search) {
    const parsedUrl = new URL(url, "http://localhost")
    parsedUrl.searchParams.set(searchParam, search)
    requestUrl = `${parsedUrl.pathname}${parsedUrl.search}`
  }

  if (method === "POST") {
    requestInit.headers = {
      "Content-Type": "application/json",
      ...requestHeaders,
    }
    requestInit.body = JSON.stringify({
      ...body,
      ...(searchMode === "server" && search ? { [searchParam]: search } : {}),
    })
  }

  const response = await fetch(requestUrl, requestInit)

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const data = await response.json()
  return mapper(data)
}

const cache = new Map<string, ApnaSelectOption[]>()

export function getCachedOptions(cacheKey: string) {
  return cache.get(cacheKey)
}

export function setCachedOptions(cacheKey: string, options: ApnaSelectOption[]) {
  cache.set(cacheKey, options)
}

export function clearOptionsCache(cacheKey?: string) {
  if (cacheKey) {
    cache.delete(cacheKey)
    return
  }

  cache.clear()
}
