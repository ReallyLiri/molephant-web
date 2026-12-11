import { useId, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Check, ChevronDown, Plus } from 'lucide-react'

interface ComboboxProps {
  value: string
  onChange: (value: string) => void
  options: string[]
  placeholder: string
  disabled?: boolean
  maxLength?: number
}

export function Combobox({ value, onChange, options, placeholder, disabled, maxLength }: ComboboxProps) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)

  const trimmedQuery = query.trim()
  const filtered = useMemo(
    () => options.filter((option) => option.toLowerCase().includes(trimmedQuery.toLowerCase())),
    [options, trimmedQuery],
  )
  const canAdd = trimmedQuery !== '' && !options.some((option) => option === trimmedQuery)
  const items = canAdd ? [trimmedQuery, ...filtered] : filtered

  const openList = () => {
    setQuery('')
    setHighlighted(0)
    setOpen(true)
  }

  const select = (option: string) => {
    onChange(option)
    setOpen(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) openList()
      else setHighlighted((current) => Math.min(current + 1, items.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (items[highlighted] !== undefined) select(items[highlighted])
      else setOpen(false)
    } else if (event.key === 'Escape' && open) {
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-1">
        <input
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          onFocus={openList}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            onChange(event.target.value)
            setQuery(event.target.value)
            setHighlighted(0)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-cocoa placeholder:text-cocoa/40 focus:outline-hidden"
        />
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-cocoa/40 transition ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </div>
      {open && items.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-56 overflow-y-auto rounded-xs bg-cream py-1 shadow-glow"
        >
          {items.map((item, index) => {
            const isNew = canAdd && index === 0
            return (
              <li
                key={isNew ? `new-${item}` : item}
                role="option"
                aria-selected={index === highlighted}
                onMouseDown={(event) => {
                  event.preventDefault()
                  select(item)
                }}
                onMouseEnter={() => setHighlighted(index)}
                className={`flex cursor-pointer items-center gap-2 px-3 py-1.5 text-cocoa ${
                  index === highlighted ? 'bg-honey/25' : ''
                }`}
              >
                {isNew ? (
                  <Plus className="h-4 w-4 shrink-0 text-ember" aria-label="חדש" />
                ) : (
                  <Check
                    className={`h-4 w-4 shrink-0 text-ember ${item === value ? '' : 'invisible'}`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{item}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
