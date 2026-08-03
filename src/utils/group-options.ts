import type { ApnaSelectOption } from "../types"

export type ApnaSelectListItem =
  | { type: "group"; key: string; label: string }
  | { type: "option"; option: ApnaSelectOption }

export function buildOptionListItems(
  options: ApnaSelectOption[]
): ApnaSelectListItem[] {
  if (!options.some((option) => option.group)) {
    return options.map((option) => ({ type: "option", option }))
  }

  const ungrouped: ApnaSelectOption[] = []
  const grouped = new Map<string, ApnaSelectOption[]>()
  const groupOrder: string[] = []

  for (const option of options) {
    if (!option.group) {
      ungrouped.push(option)
      continue
    }

    if (!grouped.has(option.group)) {
      grouped.set(option.group, [])
      groupOrder.push(option.group)
    }

    grouped.get(option.group)!.push(option)
  }

  const items: ApnaSelectListItem[] = []

  for (const option of ungrouped) {
    items.push({ type: "option", option })
  }

  for (const groupLabel of groupOrder) {
    items.push({ type: "group", key: `group-${groupLabel}`, label: groupLabel })

    for (const option of grouped.get(groupLabel)!) {
      items.push({ type: "option", option })
    }
  }

  return items
}
