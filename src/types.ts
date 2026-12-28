import type { ApnaSelectClassNames } from "./styles/default-class-names"
import type { ApnaSelectIcons } from "./icons/default-icons"

export type ApnaSelectOption = {
  value: string | number | boolean
  label: string
  disabled?: boolean
  group?: string
}

export type ApnaSelectMultipleDisplay = "text" | "badges"

export type LoadOptionsFn = (
  search: string,
  context?: { signal?: AbortSignal }
) => Promise<ApnaSelectOption[]>

export type MapResponseFn = (data: unknown) => ApnaSelectOption[]

export type ApnaSelectSearchMode = "client" | "server"

export type ApnaSelectAsyncBaseProps = {
  url?: string
  method?: "GET" | "POST"
  headers?: Record<string, string>
  body?: Record<string, unknown>
  searchMode?: ApnaSelectSearchMode
  searchParam?: string
  debounceMs?: number
  minSearchLength?: number
  mapResponse?: MapResponseFn
  loadOptions?: LoadOptionsFn
  fetchOnMount?: boolean
  cacheKey?: string
  loading?: boolean
  error?: string | Error | null
  onRetry?: () => void
  loadingText?: string
  errorText?: string
  minSearchText?: string
}

export type ApnaSelectBaseProps = ApnaSelectAsyncBaseProps & {
  options?: ApnaSelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  clearable?: boolean
  clearLabel?: string
  multipleDisplay?: ApnaSelectMultipleDisplay
  resolveLabel?: (value: string) => string | undefined
  className?: string
  contentClassName?: string
  classNames?: ApnaSelectClassNames
  searchThreshold?: number
  align?: "start" | "center" | "end"
  name?: string
  id?: string
  label?: string
  required?: boolean
  onBlur?: () => void
  fieldError?: string | Error | null
  fieldErrorText?: string
  icons?: ApnaSelectIcons
  filterFn?: (option: ApnaSelectOption, query: string) => boolean
}

export type ApnaSelectSingleProps = ApnaSelectBaseProps & {
  multiple?: false
  value?: string | number | boolean
  defaultValue?: string | number | boolean
  onValueChange?: (value: string) => void
}

export type ApnaSelectMultipleProps = ApnaSelectBaseProps & {
  multiple: true
  value?: (string | number | boolean)[]
  defaultValue?: (string | number | boolean)[]
  onValueChange?: (value: string[]) => void
}

export type ApnaSelectProps = ApnaSelectSingleProps | ApnaSelectMultipleProps

export type UseApnaSelectOptionsConfig = {
  url?: string
  method?: "GET" | "POST"
  headers?: Record<string, string>
  body?: Record<string, unknown>
  searchMode?: ApnaSelectSearchMode
  searchParam?: string
  debounceMs?: number
  minSearchLength?: number
  mapResponse?: MapResponseFn
  loadOptions?: LoadOptionsFn
  fetchOnMount?: boolean
  cacheKey?: string
  enabled?: boolean
  search?: string
}

export type UseApnaSelectOptionsResult = {
  options: ApnaSelectOption[]
  loading: boolean
  error: string | null
  awaitingSearch: boolean
  pendingSearch: boolean
  retry: () => void
  refetch: () => void
}
