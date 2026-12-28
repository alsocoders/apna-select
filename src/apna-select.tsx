import * as React from "react"

import { useApnaSelectOptions } from "./hooks/use-apna-select-options"
import {
  useControllableMultiple,
  useControllableSingle,
} from "./hooks/use-controllable"
import { useListboxKeyboard } from "./hooks/use-listbox-keyboard"
import { defaultIcons } from "./icons/default-icons"
import {
  defaultClassNames,
  mergeClassNames,
} from "./styles/default-class-names"
import type { ApnaSelectOption, ApnaSelectProps } from "./types"
import { buildOptionListItems } from "./utils/group-options"
import { Checkbox } from "./ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover"
import { cn } from "./utils/cn"

const EMPTY_OPTIONS: ApnaSelectOption[] = []

function buildOptionsKey(options: ApnaSelectOption[]) {
  return options.map((option) => `${option.value}\u0001${option.label}`).join("\u0002")
}

function resolveSelectedLabel(
  options: ApnaSelectOption[],
  value: string,
  labelCache: Record<string, string>,
  resolveLabel?: (value: string) => string | undefined
) {
  const strVal = String(value)
  return (
    options.find((option) => String(option.value) === strVal)?.label ??
    labelCache[strVal] ??
    resolveLabel?.(strVal) ??
    strVal
  )
}

function rememberSelectedLabels(
  current: Record<string, string>,
  entries: ApnaSelectOption[]
) {
  let next = current

  for (const { value, label } of entries) {
    const strVal = String(value)
    if (current[strVal] !== label) {
      if (next === current) {
        next = { ...current }
      }
      next[strVal] = label
    }
  }

  return next
}

function stopScrollPropagation(event: React.WheelEvent) {
  event.stopPropagation()
}

function defaultFilterFn(option: ApnaSelectOption, query: string) {
  return option.label.toLowerCase().includes(query.toLowerCase())
}

function getDefaultMinSearchText(minSearchLength: number) {
  if (minSearchLength <= 1) {
    return "Type to search..."
  }

  return `Type at least ${minSearchLength} characters to search.`
}

function resolveErrorMessage(
  error: string | Error | null | undefined,
  errorText?: string
) {
  if (errorText) {
    return errorText
  }

  if (!error) {
    return "Something went wrong."
  }

  return typeof error === "string" ? error : error.message
}

function resolveFieldErrorMessage(
  error: string | Error | null | undefined,
  errorText?: string
) {
  if (errorText) {
    return errorText
  }

  if (!error) {
    return undefined
  }

  return typeof error === "string" ? error : error.message
}

export const ApnaSelect = React.forwardRef<HTMLDivElement, ApnaSelectProps>(
  function ApnaSelect(props, ref) {
    const {
      options: staticOptions,
      placeholder = "Select option",
      searchPlaceholder = "Search...",
      emptyText = "No results found.",
      disabled = false,
      clearable = false,
      clearLabel = "Clear selection",
      multipleDisplay = "text",
      resolveLabel,
      className,
      contentClassName,
      classNames,
      searchThreshold = 0,
      align = "start",
      name,
      id,
      label,
      required,
      onBlur,
      fieldError,
      fieldErrorText,
      icons,
      filterFn = defaultFilterFn,
      multiple = false,
      url,
      method,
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
      loading: loadingProp,
      error: errorProp,
      onRetry,
      loadingText = "Loading...",
      errorText,
      minSearchText,
    } = props

    const [open, setOpen] = React.useState(false)
    const [search, setSearch] = React.useState("")
    const [labelCache, setLabelCache] = React.useState<Record<string, string>>({})
    const listId = React.useId()
    const listRef = React.useRef<HTMLDivElement>(null)
    const isListScrollingRef = React.useRef(false)
    const listScrollTimeoutRef = React.useRef<number | undefined>(undefined)

    function handleListWheel(event: React.WheelEvent) {
      stopScrollPropagation(event)
      isListScrollingRef.current = true

      if (listScrollTimeoutRef.current !== undefined) {
        window.clearTimeout(listScrollTimeoutRef.current)
      }

      listScrollTimeoutRef.current = window.setTimeout(() => {
        isListScrollingRef.current = false
      }, 150)
    }

    const isAsync = Boolean(url || loadOptions)

    const asyncState = useApnaSelectOptions({
      url,
      method,
      headers,
      body,
      searchMode,
      searchParam,
      debounceMs,
      minSearchLength,
      mapResponse,
      loadOptions,
      fetchOnMount,
      cacheKey,
      enabled: isAsync && (fetchOnMount || open),
      search: searchMode === "server" ? search : "",
    })

    const options = isAsync ? asyncState.options : (staticOptions ?? EMPTY_OPTIONS)
    const optionsKey = React.useMemo(() => buildOptionsKey(options), [options])
    const loading = isAsync
      ? asyncState.loading || asyncState.pendingSearch
      : Boolean(loadingProp)
    const error = isAsync ? asyncState.error : errorProp ?? null
    const retry = isAsync ? asyncState.retry : onRetry
    const awaitingServerSearch = isAsync && asyncState.awaitingSearch
    const resolvedMinSearchText =
      minSearchText ?? getDefaultMinSearchText(minSearchLength)

    const [singleValue, setSingleValue] = useControllableSingle(
      !multiple ? (props.value as string | undefined) : undefined,
      !multiple ? (props.defaultValue as string | undefined) : undefined,
      !multiple
        ? (props.onValueChange as ((value: string) => void) | undefined)
        : undefined
    )

    const [multipleValue, setMultipleValue] = useControllableMultiple(
      multiple ? (props.value as string[] | undefined) : undefined,
      multiple ? (props.defaultValue as string[] | undefined) : undefined,
      multiple
        ? (props.onValueChange as ((value: string[]) => void) | undefined)
        : undefined
    )

    const selectedValues = React.useMemo(() => {
      if (multiple) {
        return (multipleValue || []).map((v) => String(v))
      }
      if (singleValue !== undefined && singleValue !== null && singleValue !== "") {
        return [String(singleValue)]
      }
      return []
    }, [multiple, multipleValue, singleValue])

    const selectedValueKey = React.useMemo(
      () => selectedValues.join("\u0000"),
      [selectedValues]
    )

    const optionsByValue = React.useMemo(() => {
      const map = new Map<string, string>()
      for (const option of options) {
        map.set(String(option.value), option.label)
      }
      return map
    }, [optionsKey])

    const selectedLabels = React.useMemo(() => {
      const merged = { ...labelCache }
      const values = selectedValueKey ? selectedValueKey.split("\u0000") : []

      for (const value of values) {
        const label = optionsByValue.get(value)
        if (label) {
          merged[value] = label
        }
      }

      return merged
    }, [labelCache, optionsByValue, selectedValueKey])

    const showSearch =
      searchMode === "server" ||
      options.length > searchThreshold ||
      (isAsync && searchMode === "client")

    const filteredOptions = React.useMemo(() => {
      if (searchMode === "server" || !showSearch || !search.trim()) {
        return options
      }

      const query = search.trim()
      return options.filter((option) => filterFn(option, query))
    }, [filterFn, options, search, searchMode, showSearch])

    const optionListItems = React.useMemo(
      () => buildOptionListItems(filteredOptions),
      [filteredOptions]
    )

    const showBadges = multiple && multipleDisplay === "badges"
    const hasSelection = selectedValues.length > 0
    const showClearButton = clearable && hasSelection && !disabled

    const getLabelForValue = React.useCallback(
      (value: string) =>
        resolveSelectedLabel(options, value, selectedLabels, resolveLabel),
      [options, resolveLabel, selectedLabels]
    )

    React.useEffect(() => {
      if (!open) {
        setSearch((current) => (current === "" ? current : ""))
      }
    }, [open])

    const displayLabel = React.useMemo(() => {
      if (!selectedValues.length) {
        return placeholder
      }

      if (multiple) {
        const labels = selectedValues.map((value) => getLabelForValue(value))
        return labels.join(", ")
      }

      return getLabelForValue(selectedValues[0])
    }, [
      getLabelForValue,
      multiple,
      placeholder,
      selectedValues,
    ])

    const mergedClassNames = React.useMemo(
      () =>
        mergeClassNames(defaultClassNames, classNames, {
          trigger: className,
          content: contentClassName,
        }),
      [className, classNames, contentClassName]
    )

    const resolvedIcons = {
      chevron: icons?.chevron ?? defaultIcons.chevron,
      search: icons?.search ?? defaultIcons.search,
      check: icons?.check ?? defaultIcons.check,
      clear: icons?.clear ?? defaultIcons.clear,
    }

    function handleClear(event: React.MouseEvent<HTMLButtonElement>) {
      event.preventDefault()
      event.stopPropagation()

      if (multiple) {
        setMultipleValue([])
        return
      }

      setSingleValue("")
    }

    function removeBadgeValue(
      value: string,
      event: React.MouseEvent<HTMLButtonElement>
    ) {
      event.preventDefault()
      event.stopPropagation()
      setMultipleValue(multipleValue.filter((item) => item !== value))
    }

    function toggleMultiple(value: string) {
      const nextValue = multipleValue.includes(value)
        ? multipleValue.filter((item) => item !== value)
        : [...multipleValue, value]

      setMultipleValue(nextValue)
    }

    function handleSelect(value: string) {
      const option = filteredOptions.find((item) => item.value === value)

      if (option) {
        setLabelCache((current) => rememberSelectedLabels(current, [option]))
      }

      if (multiple) {
        toggleMultiple(value)
        return
      }

      setSingleValue(value)
      setOpen(false)
    }

    const {
      highlightedValue,
      activeDescendantId,
      getOptionId,
      handleKeyDown,
      setHighlightedValue,
    } = useListboxKeyboard({
      open,
      setOpen,
      options: filteredOptions,
      selectedValues,
      onSelect: handleSelect,
      disabled,
      listId,
      listRef,
    })

    const resolvedFieldErrorMessage = resolveFieldErrorMessage(
      fieldError,
      fieldErrorText
    )
    const hasFieldError = Boolean(resolvedFieldErrorMessage)

    return (
      <Popover
        open={disabled ? false : open}
        onOpenChange={(nextOpen) => {
          if (!disabled) {
            setOpen(nextOpen)
          }
        }}
        modal={false}
      >
        <div className={mergedClassNames.field}>
          {label ? (
            <label htmlFor={id} className="apna-select-label">
              {label}
              {required ? (
                <span className="apna-select-label-required"> *</span>
              ) : null}
            </label>
          ) : null}
          <PopoverTrigger asChild>
            <div
              ref={ref}
              id={id}
              role="combobox"
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-controls={open ? `${listId}-listbox` : undefined}
              aria-activedescendant={open ? activeDescendantId : undefined}
              aria-disabled={disabled || undefined}
              aria-required={required || undefined}
              aria-invalid={hasFieldError || undefined}
              tabIndex={disabled ? -1 : 0}
              onBlur={onBlur}
              onKeyDown={handleKeyDown}
              className={cn(
                mergedClassNames.trigger,
                showBadges && hasSelection && "apna-select-trigger--badges",
                !selectedValues.length && "apna-select-trigger--placeholder",
                hasFieldError && "apna-select-trigger--error"
              )}
            >
              {showBadges && hasSelection ? (
                <span className={mergedClassNames.triggerBadges}>
                  {selectedValues.map((value) => (
                    <span key={value} className={mergedClassNames.badge}>
                      <span className={mergedClassNames.badgeLabel}>
                        {getLabelForValue(value)}
                      </span>
                      <button
                        type="button"
                        className={mergedClassNames.badgeRemove}
                        aria-label={`Remove ${getLabelForValue(value)}`}
                        onClick={(event) => removeBadgeValue(value, event)}
                      >
                        {resolvedIcons.clear}
                      </button>
                    </span>
                  ))}
                </span>
              ) : (
                <span className={mergedClassNames.triggerLabel}>{displayLabel}</span>
              )}
              <span className={mergedClassNames.triggerActions}>
                {showClearButton ? (
                  <button
                    type="button"
                    className={mergedClassNames.clear}
                    aria-label={clearLabel}
                    onClick={handleClear}
                  >
                    {resolvedIcons.clear}
                  </button>
                ) : null}
                <span className={mergedClassNames.chevron}>
                  {resolvedIcons.chevron}
                </span>
              </span>
            </div>
          </PopoverTrigger>
          {hasFieldError ? (
            <p className="apna-select-field-error" role="alert">
              {resolvedFieldErrorMessage}
            </p>
          ) : null}
        </div>

        <PopoverContent
          align={align}
          sideOffset={4}
          collisionPadding={12}
          onOpenAutoFocus={(event) => {
            if (!(searchMode === "server" && showSearch)) {
              event.preventDefault()
            }
          }}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onKeyDown={handleKeyDown}
          onWheel={stopScrollPropagation}
          className={mergedClassNames.content}
        >
          {showSearch ? (
            <div className={mergedClassNames.searchContainer}>
              <span className={mergedClassNames.searchIcon}>
                {resolvedIcons.search}
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className={mergedClassNames.searchInput}
                aria-label={searchPlaceholder}
                autoComplete="off"
              />
            </div>
          ) : null}

          <div
            ref={listRef}
            className={mergedClassNames.list}
            onWheel={handleListWheel}
          >
            {loading ? (
              <div className={mergedClassNames.loading}>
                <span className={mergedClassNames.spinner} aria-hidden="true" />
                <span>{loadingText}</span>
              </div>
            ) : error ? (
              <div className={mergedClassNames.error}>
                <p>{resolveErrorMessage(error, errorText)}</p>
                {retry ? (
                  <button
                    type="button"
                    className={mergedClassNames.retryButton}
                    onClick={retry}
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            ) : awaitingServerSearch ? (
              <div className={mergedClassNames.empty}>{resolvedMinSearchText}</div>
            ) : filteredOptions.length === 0 ? (
              <div className={mergedClassNames.empty}>{emptyText}</div>
            ) : (
              <ul
                id={`${listId}-listbox`}
                role="listbox"
                aria-multiselectable={multiple || undefined}
              >
                {optionListItems.map((item) => {
                  if (item.type === "group") {
                    return (
                      <li key={item.key} role="presentation">
                        <div
                          className={mergedClassNames.groupLabel}
                          role="presentation"
                        >
                          {item.label}
                        </div>
                      </li>
                    )
                  }

                  const option = item.option
                  const strOptionVal = String(option.value)
                  const isSelected = selectedValues.includes(strOptionVal)
                  const isHighlighted = highlightedValue === strOptionVal

                  return (
                    <li key={strOptionVal} role="presentation">
                      <button
                        id={getOptionId(strOptionVal)}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={isSelected}
                        disabled={option.disabled}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSelect(strOptionVal)}
                        onMouseEnter={() => {
                          if (!option.disabled && !isListScrollingRef.current) {
                            setHighlightedValue(strOptionVal)
                          }
                        }}
                        className={cn(
                          mergedClassNames.option,
                          option.group && mergedClassNames.optionGrouped,
                          isSelected && mergedClassNames.optionSelected,
                          isHighlighted && mergedClassNames.optionHighlighted
                        )}
                      >
                        {multiple ? (
                          <Checkbox
                            checked={isSelected}
                            className={mergedClassNames.checkbox}
                          />
                        ) : null}
                        <span className={mergedClassNames.optionLabel}>
                          {option.label}
                        </span>
                        {!multiple && isSelected ? (
                          <span className={mergedClassNames.optionCheck}>
                            {resolvedIcons.check}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </PopoverContent>

        {name ? (
          multiple ? (
            selectedValues.map((value) => (
              <input key={value} type="hidden" name={name} value={value} />
            ))
          ) : (
            <input type="hidden" name={name} value={singleValue} />
          )
        ) : null}
      </Popover>
    )
  }
)

ApnaSelect.displayName = "ApnaSelect"
