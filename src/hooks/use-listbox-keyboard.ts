import * as React from "react"

import type { ApnaSelectOption } from "../types"

type UseListboxKeyboardOptions = {
  open: boolean
  setOpen: (open: boolean) => void
  options: ApnaSelectOption[]
  selectedValues: string[]
  onSelect: (value: string) => void
  disabled?: boolean
  listId: string
  listRef: React.RefObject<HTMLElement | null>
}

function scrollOptionIntoListView(
  listElement: HTMLElement,
  optionElement: HTMLElement
) {
  const listRect = listElement.getBoundingClientRect()
  const optionRect = optionElement.getBoundingClientRect()

  if (optionRect.top < listRect.top) {
    listElement.scrollTop -= listRect.top - optionRect.top
  } else if (optionRect.bottom > listRect.bottom) {
    listElement.scrollTop += optionRect.bottom - listRect.bottom
  }
}

export function useListboxKeyboard({
  open,
  setOpen,
  options,
  selectedValues,
  onSelect,
  disabled = false,
  listId,
  listRef,
}: UseListboxKeyboardOptions) {
  const [highlightedValue, setHighlightedValue] = React.useState<
    string | undefined
  >(undefined)
  const shouldScrollToHighlightRef = React.useRef(false)
  const openInitializedRef = React.useRef(false)
  const prevSelectableCountRef = React.useRef(0)

  const selectableOptions = React.useMemo(
    () => options.filter((option) => !option.disabled),
    [options]
  )

  const setHighlightedValueWithScroll = React.useCallback(
    (value: string | undefined) => {
      shouldScrollToHighlightRef.current = true
      setHighlightedValue(value)
    },
    []
  )

  React.useEffect(() => {
    if (!open) {
      openInitializedRef.current = false
      prevSelectableCountRef.current = 0
      setHighlightedValue((current) => (current === undefined ? current : undefined))
      shouldScrollToHighlightRef.current = false
      return
    }

    const optionsJustLoaded =
      prevSelectableCountRef.current === 0 && selectableOptions.length > 0
    prevSelectableCountRef.current = selectableOptions.length

    if (openInitializedRef.current && !optionsJustLoaded) {
      return
    }

    if (!selectableOptions.length) {
      return
    }

    openInitializedRef.current = true

    const selectedOption = selectableOptions.find((option) =>
      selectedValues.includes(option.value)
    )

    setHighlightedValueWithScroll(
      selectedOption?.value ?? selectableOptions[0]?.value
    )
  }, [open, selectableOptions, selectedValues, setHighlightedValueWithScroll])

  React.useEffect(() => {
    if (!open || !selectableOptions.length) {
      return
    }

    if (
      highlightedValue &&
      selectableOptions.some((option) => option.value === highlightedValue)
    ) {
      return
    }

    setHighlightedValue(selectableOptions[0]?.value)
  }, [open, selectableOptions, highlightedValue])

  React.useEffect(() => {
    if (!open || !highlightedValue || !shouldScrollToHighlightRef.current) {
      return
    }

    shouldScrollToHighlightRef.current = false

    const listElement = listRef.current
    const optionElement = document.getElementById(
      `${listId}-option-${highlightedValue}`
    )

    if (listElement && optionElement) {
      scrollOptionIntoListView(listElement, optionElement)
    }
  }, [highlightedValue, listId, listRef, open])

  const moveHighlight = React.useCallback(
    (direction: 1 | -1) => {
      if (!selectableOptions.length) {
        return
      }

      const currentIndex = selectableOptions.findIndex(
        (option) => option.value === highlightedValue
      )
      const startIndex = currentIndex >= 0 ? currentIndex : 0
      const nextIndex =
        direction === 1
          ? (startIndex + 1) % selectableOptions.length
          : (startIndex - 1 + selectableOptions.length) %
            selectableOptions.length

      setHighlightedValueWithScroll(selectableOptions[nextIndex]?.value)
    },
    [highlightedValue, selectableOptions, setHighlightedValueWithScroll]
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (disabled) {
        return
      }

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault()
          event.stopPropagation()
          if (!open) {
            setOpen(true)
            return
          }
          moveHighlight(1)
          return
        }
        case "ArrowUp": {
          event.preventDefault()
          event.stopPropagation()
          if (!open) {
            setOpen(true)
            return
          }
          moveHighlight(-1)
          return
        }
        case "Home": {
          if (!open || !selectableOptions.length) {
            return
          }
          event.preventDefault()
          setHighlightedValueWithScroll(selectableOptions[0]?.value)
          return
        }
        case "End": {
          if (!open || !selectableOptions.length) {
            return
          }
          event.preventDefault()
          setHighlightedValueWithScroll(
            selectableOptions[selectableOptions.length - 1]?.value
          )
          return
        }
        case "Enter":
        case " ": {
          if (event.key === " " && event.target instanceof HTMLInputElement) {
            return
          }
          event.preventDefault()
          if (!open) {
            setOpen(true)
            return
          }
          if (highlightedValue) {
            onSelect(highlightedValue)
          }
          return
        }
        case "Escape": {
          if (!open) {
            return
          }
          event.preventDefault()
          setOpen(false)
          return
        }
        case "Tab": {
          if (open) {
            setOpen(false)
          }
          return
        }
        default:
          return
      }
    },
    [
      disabled,
      highlightedValue,
      moveHighlight,
      onSelect,
      open,
      selectableOptions,
      setHighlightedValueWithScroll,
      setOpen,
    ]
  )

  const getOptionId = React.useCallback(
    (value: string) => `${listId}-option-${value}`,
    [listId]
  )

  const activeDescendantId = highlightedValue
    ? getOptionId(highlightedValue)
    : undefined

  return {
    highlightedValue,
    activeDescendantId,
    getOptionId,
    handleKeyDown,
    setHighlightedValue,
  }
}
