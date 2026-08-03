export const defaultClassNames = {
  field: "apna-select-field",
  trigger: "apna-select-trigger",
  triggerLabel: "apna-select-trigger-label",
  triggerBadges: "apna-select-badges",
  badge: "apna-select-badge",
  badgeLabel: "apna-select-badge-label",
  badgeRemove: "apna-select-badge-remove",
  triggerActions: "apna-select-trigger-actions",
  clear: "apna-select-clear",
  chevron: "apna-select-chevron",
  content: "apna-select-content",
  searchContainer: "apna-select-search",
  searchInput: "apna-select-search-input",
  searchIcon: "apna-select-search-icon",
  list: "apna-select-list apna-scrollbar",
  groupLabel: "apna-select-group-label",
  option: "apna-select-option",
  optionGrouped: "apna-select-option--grouped",
  optionSelected: "apna-select-option--selected",
  optionHighlighted: "apna-select-option--highlighted",
  optionLabel: "apna-select-option-label",
  optionCheck: "apna-select-option-check",
  empty: "apna-select-empty",
  checkbox: "apna-select-checkbox",
  loading: "apna-select-loading",
  error: "apna-select-error",
  retryButton: "apna-select-retry",
  spinner: "apna-select-spinner",
  popover: "apna-select-popover",
} as const

export type ApnaSelectClassNames = Partial<
  Record<keyof typeof defaultClassNames, string>
>

export function mergeClassNames(
  defaults: ApnaSelectClassNames,
  overrides?: ApnaSelectClassNames,
  shortcuts?: {
    trigger?: string
    content?: string
  }
): Record<keyof typeof defaultClassNames, string> {
  const merged = { ...defaults }

  if (overrides) {
    for (const key of Object.keys(overrides) as (keyof ApnaSelectClassNames)[]) {
      if (overrides[key]) {
        merged[key] = `${merged[key]} ${overrides[key]}`.trim()
      }
    }
  }

  if (shortcuts?.trigger) {
    merged.trigger = `${merged.trigger} ${shortcuts.trigger}`.trim()
  }

  if (shortcuts?.content) {
    merged.content = `${merged.content} ${shortcuts.content}`.trim()
  }

  return merged as Record<keyof typeof defaultClassNames, string>
}
