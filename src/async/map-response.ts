import type { ApnaSelectOption, MapResponseFn } from "../types"

function isOptionArray(value: unknown): value is ApnaSelectOption[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        "value" in item &&
        "label" in item
    )
  )
}

export function defaultMapResponse(data: unknown): ApnaSelectOption[] {
  if (isOptionArray(data)) {
    return data
  }

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>

    for (const key of ["data", "items", "results", "options"]) {
      const nested = record[key]
      if (isOptionArray(nested)) {
        return nested
      }
    }
  }

  throw new Error(
    "Unable to map API response to options. Provide a mapResponse function."
  )
}

export function resolveMapResponse(
  mapResponse?: MapResponseFn
): MapResponseFn {
  return mapResponse ?? defaultMapResponse
}
