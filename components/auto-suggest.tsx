"use client"

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"

type AutoSuggestProps = {
  items: string[]
  placeholder?: string
  emptyMessage?: string
  onSelect?: (value: string) => void
  className?: string
  name?: string
  defaultValue?: string
}

export function AutoSuggest({
  items,
  placeholder = "Type something...",
  emptyMessage = "No suggestions found",
  onSelect,
  className,
  name,
  defaultValue = "",
}: AutoSuggestProps) {
  const [query, setQuery] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [keyboardActive, setKeyboardActive] = useState(false)
  const listId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = useMemo(() => {
    const value = query.trim().toLowerCase()
    if (!value) return []

    return items
      .filter((item) => item.toLowerCase().includes(value))
      .slice(0, 8)
  }, [items, query])

  const showSuggestions = isOpen && query.trim().length > 0

  function selectSuggestion(value: string) {
    setQuery(value)
    setIsOpen(false)
    setKeyboardActive(false)
    onSelect?.(value)
    inputRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false)
      return
    }

    if (!showSuggestions || suggestions.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setKeyboardActive(true)
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setKeyboardActive(true)
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === "Enter" && keyboardActive) {
      // Enter picks the highlighted suggestion; otherwise the parent form submits.
      event.preventDefault()
      selectSuggestion(suggestions[activeIndex])
    }
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false)
    }
  }

  function highlightMatch(suggestion: string) {
    const value = query.trim()
    const index = suggestion.toLowerCase().indexOf(value.toLowerCase())

    if (index === -1) return suggestion

    return (
      <>
        {suggestion.slice(0, index)}
        <strong className="font-semibold text-foreground">
          {suggestion.slice(index, index + value.length)}
        </strong>
        {suggestion.slice(index + value.length)}
      </>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full max-w-md", className)}
      onBlur={handleBlur}
    >
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search with auto suggestions"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={listId}
          aria-activedescendant={
            showSuggestions && suggestions.length > 0
              ? `${listId}-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          name={name}
          value={query}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      {showSuggestions && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-border bg-popover p-1 text-sm shadow-md"
        >
          {suggestions.length === 0 ? (
            <li className="px-3 py-2 text-muted-foreground">{emptyMessage}</li>
          ) : (
            suggestions.map((suggestion, index) => (
              <li
                key={suggestion}
                id={`${listId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectSuggestion(suggestion)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-2 text-popover-foreground",
                  index === activeIndex && "bg-accent text-accent-foreground",
                )}
              >
                {highlightMatch(suggestion)}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
