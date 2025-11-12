import React from 'react'
import './SearchBar.css'

export interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  debounceMs?: number
  className?: string
  disabled?: boolean
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  disabled = false,
}: SearchBarProps) {
  const handleClear = () => {
    onChange('')
  }

  return (
    <div className={`g-search-bar ${className}`}>
      <div className="g-search-bar-wrapper">
        <svg
          className="g-search-bar-icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 10.5L14 14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="g-search-bar-input"
          disabled={disabled}
          aria-label="Search"
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="g-search-bar-clear"
            aria-label="Clear search"
            title="Clear search"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
