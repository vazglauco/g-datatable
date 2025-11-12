import React from 'react'
import { SearchBar } from '../SearchBar'
import './TableToolbar.css'

export interface TableToolbarAction {
  label: string
  onClick: () => void
  icon?: React.ReactNode
  variant?: 'default' | 'primary' | 'danger'
  disabled?: boolean
}

export interface TableToolbarProps {
  // Search
  searchValue?: string
  onSearchChange?: (value: string) => void
  showSearch?: boolean
  searchPlaceholder?: string

  // Actions
  actions?: TableToolbarAction[]

  // Bulk actions (shown when rows selected)
  bulkActions?: TableToolbarAction[]
  selectedCount?: number

  // Column visibility
  onColumnVisibilityClick?: () => void
  showColumnVisibility?: boolean

  // Export
  onExportCSV?: () => void
  onExportJSON?: () => void
  showExport?: boolean

  // Custom content
  children?: React.ReactNode
  className?: string
}

export function TableToolbar({
  searchValue = '',
  onSearchChange,
  showSearch = true,
  searchPlaceholder = 'Search...',
  actions = [],
  bulkActions = [],
  selectedCount = 0,
  onColumnVisibilityClick,
  showColumnVisibility = true,
  onExportCSV,
  onExportJSON,
  showExport = true,
  children,
  className = '',
}: TableToolbarProps) {
  const hasBulkActions = selectedCount > 0 && bulkActions.length > 0

  return (
    <div className={`g-table-toolbar ${className}`}>
      {/* Bulk actions bar (shown when rows selected) */}
      {hasBulkActions && (
        <div className="g-table-toolbar-bulk">
          <span className="g-table-toolbar-selected-count">
            {selectedCount} {selectedCount === 1 ? 'row' : 'rows'} selected
          </span>
          <div className="g-table-toolbar-bulk-actions">
            {bulkActions.map((action, index) => (
              <button
                key={index}
                onClick={action.onClick}
                disabled={action.disabled}
                className={`g-table-toolbar-button ${
                  action.variant ? `variant-${action.variant}` : ''
                }`}
                title={action.label}
              >
                {action.icon && (
                  <span className="g-table-toolbar-button-icon">
                    {action.icon}
                  </span>
                )}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main toolbar (hidden when bulk actions shown) */}
      {!hasBulkActions && (
        <div className="g-table-toolbar-main">
          <div className="g-table-toolbar-left">
            {/* Search */}
            {showSearch && onSearchChange && (
              <SearchBar
                value={searchValue}
                onChange={onSearchChange}
                placeholder={searchPlaceholder}
              />
            )}

            {/* Custom content */}
            {children}
          </div>

          <div className="g-table-toolbar-right">
            {/* Regular actions */}
            {actions.map((action, index) => (
              <button
                key={index}
                onClick={action.onClick}
                disabled={action.disabled}
                className={`g-table-toolbar-button ${
                  action.variant ? `variant-${action.variant}` : ''
                }`}
                title={action.label}
              >
                {action.icon && (
                  <span className="g-table-toolbar-button-icon">
                    {action.icon}
                  </span>
                )}
                <span>{action.label}</span>
              </button>
            ))}

            {/* Column visibility */}
            {showColumnVisibility && onColumnVisibilityClick && (
              <button
                onClick={onColumnVisibilityClick}
                className="g-table-toolbar-button"
                title="Show/hide columns"
                aria-label="Show/hide columns"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2 3h12M2 8h12M2 13h12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Columns</span>
              </button>
            )}

            {/* Export dropdown */}
            {showExport && (onExportCSV || onExportJSON) && (
              <div className="g-table-toolbar-dropdown">
                <button
                  className="g-table-toolbar-button"
                  title="Export data"
                  aria-label="Export data"
                  aria-haspopup="true"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8 2v8m0 0l3-3m-3 3L5 7m-3 7h12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Export</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
                <div className="g-table-toolbar-dropdown-menu">
                  {onExportCSV && (
                    <button onClick={onExportCSV} className="g-table-toolbar-dropdown-item">
                      Export as CSV
                    </button>
                  )}
                  {onExportJSON && (
                    <button onClick={onExportJSON} className="g-table-toolbar-dropdown-item">
                      Export as JSON
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
