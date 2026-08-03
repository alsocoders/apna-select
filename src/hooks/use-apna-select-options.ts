import * as React from "react"

import {
  fetchOptions,
  getCachedOptions,
  setCachedOptions,
} from "../async/fetch-options"
import { useDebounce } from "./use-debounce"
import type {
  ApnaSelectOption,
  UseApnaSelectOptionsConfig,
  UseApnaSelectOptionsResult,
} from "../types"

export function useApnaSelectOptions(
  config: UseApnaSelectOptionsConfig
): UseApnaSelectOptionsResult {
  const {
    url,
    method = "GET",
    headers,
    body,
    searchMode = "client",
    searchParam = "search",
    debounceMs = 300,
    minSearchLength = 0,
    mapResponse,
    loadOptions,
    fetchOnMount = true,
    cacheKey,
    enabled = true,
    search = "",
  } = config

  const debouncedSearch = useDebounce(search, debounceMs)
  const [options, setOptions] = React.useState<ApnaSelectOption[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const requestIdRef = React.useRef(0)

  const resolvedCacheKey = React.useMemo(() => {
    if (cacheKey) {
      return cacheKey
    }

    if (url) {
      return `${url}:${searchMode}:${searchParam}`
    }

    return "custom-load-options"
  }, [cacheKey, searchMode, searchParam, url])

  const runFetch = React.useCallback(
    async (query: string, force = false) => {
      if (!enabled) {
        return
      }

      if (searchMode === "server" && query.length < minSearchLength) {
        setOptions([])
        setError(null)
        setLoading(false)
        return
      }

      if (!force) {
        const cached = getCachedOptions(`${resolvedCacheKey}:${query}`)
        if (cached) {
          setOptions(cached)
          setError(null)
          setLoading(false)
          return
        }
      }

      const requestId = ++requestIdRef.current
      const controller = new AbortController()

      setLoading(true)
      setError(null)

      try {
        let nextOptions: ApnaSelectOption[]

        if (loadOptions) {
          nextOptions = await loadOptions(query, { signal: controller.signal })
        } else if (url) {
          nextOptions = await fetchOptions({
            url,
            method,
            headers,
            body,
            search: query,
            searchMode,
            searchParam,
            mapResponse,
            signal: controller.signal,
          })
        } else {
          throw new Error("Either url or loadOptions must be provided.")
        }

        if (requestId !== requestIdRef.current) {
          return
        }

        setOptions(nextOptions)
        setCachedOptions(`${resolvedCacheKey}:${query}`, nextOptions)
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return
        }

        if (requestId !== requestIdRef.current) {
          return
        }

        const message =
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to load options."

        setError(message)
        setOptions([])
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false)
        }
      }

      return () => {
        controller.abort()
      }
    },
    [
      body,
      enabled,
      headers,
      loadOptions,
      mapResponse,
      method,
      minSearchLength,
      resolvedCacheKey,
      searchMode,
      searchParam,
      url,
    ]
  )

  React.useEffect(() => {
    if (!enabled) {
      return
    }

    if (!fetchOnMount && !search) {
      return
    }

    if (searchMode === "server") {
      void runFetch(debouncedSearch)
      return
    }

    void runFetch("")
  }, [
    debouncedSearch,
    enabled,
    fetchOnMount,
    runFetch,
    search,
    searchMode,
  ])

  const retry = React.useCallback(() => {
    const query = searchMode === "server" ? debouncedSearch : ""
    void runFetch(query, true)
  }, [debouncedSearch, runFetch, searchMode])

  const refetch = retry

  const awaitingSearch =
    searchMode === "server" && debouncedSearch.length < minSearchLength

  const pendingSearch =
    searchMode === "server" &&
    search.length >= minSearchLength &&
    search !== debouncedSearch

  return {
    options,
    loading,
    error,
    awaitingSearch,
    pendingSearch,
    retry,
    refetch,
  }
}
