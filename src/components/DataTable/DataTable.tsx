import React, { useMemo, useRef, useEffect, useState } from 'react'
import { useTableInstance } from '../../core/hooks'
import type { TableOptions, Data, Column as CoreColumn } from '../../core/types'
import { Pagination } from '../Pagination'
import { TableToolbar } from '../TableToolbar'
import './DataTable.css'
interface IndeterminateCheckboxProps {
  checked: boolean
  indeterminate?: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  'aria-label'?: string
  className?: string
}

function IndeterminateCheckbox({
  checked,
  indeterminate = false,
  onChange,
  'aria-label': ariaLabel,
  className,
}: IndeterminateCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={ariaLabel}
      className={className}
    />
  )
}

export interface Column<TData extends Data = Data>
  extends Partial<CoreColumn<TData>> {
  id: string
  accessorKey: keyof TData
  header: string
}

export interface DataTableProps<TData extends Data = Data>
  extends Partial<TableOptions<TData>> {
  data: TData[]
  columns: Column<TData>[]
  className?: string
  loading?: boolean
  emptyMessage?: string
  showToolbar?: boolean
  showSearch?: boolean
  showPagination?: boolean
  showColumnVisibility?: boolean
  showExport?: boolean
  pageSizeOptions?: number[]
  searchPlaceholder?: string
  renderToolbar?: (table: ReturnType<typeof useTableInstance<TData>>) => React.ReactNode
  renderPagination?: (table: ReturnType<typeof useTableInstance<TData>>) => React.ReactNode
}

export function DataTable<TData extends Data = Data>({
  data,
  columns: userColumns,
  className = '',
  loading = false,
  emptyMessage = 'No data available',
  showToolbar = true,
  showSearch = true,
  showPagination = true,
  showColumnVisibility = true,
  showExport = true,
  enableRowSelection = true,
  pageSizeOptions = [10, 25, 50, 100],
  searchPlaceholder = 'Search...',
  renderToolbar,
  renderPagination,
  initialState,
  state,
  onSortingChange,
  onPaginationChange,
  onColumnFiltersChange,
  onGlobalFilterChange,
  onRowSelectionChange,
  onColumnVisibilityChange,
  ...tableOptions
}: DataTableProps<TData>) {
  const columns = useMemo<CoreColumn<TData>[]>(() => {
    return userColumns.map((col) => ({
      id: col.id,
      accessorKey: col.accessorKey,
      header: col.header,
      cell: col.cell,
      footer: col.footer,
      size: col.size,
      minSize: col.minSize,
      maxSize: col.maxSize,
      enableSorting: col.enableSorting ?? true,
      enableFiltering: col.enableFiltering ?? true,
      enableResizing: col.enableResizing ?? false,
      enableHiding: col.enableHiding ?? true,
      meta: col.meta,
    }))
  }, [userColumns])

  // Initialize table instance with all features
  const table = useTableInstance({
    data,
    columns,
    initialState: initialState ?? {
      pagination: {
        pageIndex: 0,
        pageSize: pageSizeOptions[0],
      },
    },
    state,
    onSortingChange,
    onPaginationChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onRowSelectionChange,
    onColumnVisibilityChange,
    enableRowSelection,
    ...tableOptions,
  })

  const tableState = table.getState()
  const [showColumnSelector, setShowColumnSelector] = useState(false)

  // Loading state
  if (loading) {
    return (
      <div className={`g-datatable ${className}`}>
        <div className="g-datatable-loading">
          <div className="g-datatable-spinner" />
          <span>Loading...</span>
        </div>
      </div>
    )
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className={`g-datatable ${className}`}>
        <div className="g-datatable-empty">
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="8"
              y="16"
              width="48"
              height="40"
              rx="4"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M8 24h48M20 16v8M44 16v8" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p>{emptyMessage}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`g-datatable ${className}`}>
      {/* Toolbar */}
      {showToolbar &&
        (renderToolbar ? (
          renderToolbar(table)
        ) : (
          <TableToolbar
            searchValue={tableState.globalFilter}
            onSearchChange={showSearch ? table.setGlobalFilter : undefined}
            showSearch={showSearch}
            searchPlaceholder={searchPlaceholder}
            selectedCount={table.getSelectedRowCount()}
            bulkActions={
              enableRowSelection
                ? [
                    {
                      label: 'Delete',
                      onClick: () => {
                        console.log('Delete rows:', table.getSelectedRowIds())
                        table.resetRowSelection()
                      },
                      variant: 'danger' as const,
                    },
                  ]
                : []
            }
            onColumnVisibilityClick={
              showColumnVisibility ? () => setShowColumnSelector(!showColumnSelector) : undefined
            }
            showColumnVisibility={showColumnVisibility}
            onExportCSV={showExport ? () => table.exportToCSV() : undefined}
            onExportJSON={showExport ? () => table.exportToJSON() : undefined}
            showExport={showExport}
          />
        ))}

      {/* Column visibility selector */}
      {showColumnSelector && showColumnVisibility && (
        <div className="g-datatable-column-selector">
          <div className="g-datatable-column-selector-header">
            <h4>Show/Hide Columns</h4>
            <button
              onClick={() => setShowColumnSelector(false)}
              className="g-datatable-column-selector-close"
              aria-label="Close column selector"
            >
              ✕
            </button>
          </div>
          <div className="g-datatable-column-selector-list">
            {table.allColumns.map((column) => (
              <label
                key={column.id}
                className="g-datatable-column-selector-item"
              >
                <input
                  type="checkbox"
                  checked={table.getIsColumnVisible(column.id)}
                  onChange={(e) => table.toggleColumnVisibility(column.id, e.target.checked)}
                  disabled={!column.enableHiding}
                />
                <span>
                  {typeof column.header === 'string'
                    ? column.header
                    : column.id}
                </span>
              </label>
            ))}
          </div>
          <div className="g-datatable-column-selector-footer">
            <button
              onClick={() => table.resetColumnVisibility()}
              className="g-datatable-button-secondary"
            >
              Reset
            </button>
            <button
              onClick={() => setShowColumnSelector(false)}
              className="g-datatable-button-primary"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="g-datatable-container">
        <table
          className="g-datatable-table"
          role="grid"
          aria-rowcount={data.length}
          aria-colcount={table.columns.length}
        >
          <thead>
            <tr role="row">
              {/* Selection checkbox column */}
              {enableRowSelection && (
                <th
                  role="columnheader"
                  className="g-datatable-th g-datatable-checkbox-cell"
                >
                  <IndeterminateCheckbox
                    checked={table.getIsAllRowsSelected()}
                    indeterminate={table.getIsSomeRowsSelected()}
                    onChange={(e) => table.toggleAllRowsSelected(e.target.checked)}
                    aria-label="Select all rows"
                    className="g-datatable-checkbox"
                  />
                </th>
              )}

              {/* Column headers */}
              {table.columns.map((column, colIndex) => {
                const isSorted = table.getIsSorted(column.id)
                const sortIndex = table.getSortIndex(column.id)

                return (
                  <th
                    key={column.id}
                    role="columnheader"
                    aria-colindex={colIndex + (enableRowSelection ? 2 : 1)}
                    aria-sort={
                      isSorted === 'asc'
                        ? 'ascending'
                        : isSorted === 'desc'
                        ? 'descending'
                        : 'none'
                    }
                    className={`g-datatable-th ${
                      column.enableSorting ? 'sortable' : ''
                    }`}
                    style={{ width: column.size }}
                    onClick={() =>
                      column.enableSorting && table.toggleSorting(column.id)
                    }
                    onKeyDown={(e) =>
                      column.enableSorting &&
                      (e.key === 'Enter' || e.key === ' ') &&
                      table.toggleSorting(column.id)
                    }
                    tabIndex={column.enableSorting ? 0 : undefined}
                  >
                    <div className="g-datatable-header">
                      <span>
                        {typeof column.header === 'string'
                          ? column.header
                          : column.header({ column, table })}
                      </span>
                      {column.enableSorting && isSorted && (
                        <span className="g-datatable-sort-icon">
                          {isSorted === 'asc' ? '↑' : '↓'}
                          {sortIndex > -1 && tableState.sorting.length > 1 && (
                            <span className="g-datatable-sort-index">
                              {sortIndex + 1}
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                role="row"
                aria-rowindex={rowIndex + 2}
                aria-selected={row.getIsSelected()}
                className={row.getIsSelected() ? 'selected' : ''}
              >
                {/* Selection checkbox */}
                {enableRowSelection && (
                  <td
                    role="gridcell"
                    className="g-datatable-td g-datatable-checkbox-cell"
                  >
                    <input
                      type="checkbox"
                      checked={row.getIsSelected()}
                      onChange={(e) => row.toggleSelected(e.target.checked)}
                      aria-label={`Select row ${rowIndex + 1}`}
                      className="g-datatable-checkbox"
                    />
                  </td>
                )}

                {/* Data cells */}
                {table.columns.map((column, colIndex) => {
                  const value = row.getValue(column.id)

                  return (
                    <td
                      key={`${row.id}-${column.id}`}
                      role="gridcell"
                      aria-colindex={colIndex + (enableRowSelection ? 2 : 1)}
                      className="g-datatable-td"
                    >
                      {column.cell
                        ? column.cell({ row, column, value, table })
                        : String(value ?? '')}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {showPagination &&
        (renderPagination ? (
          renderPagination(table)
        ) : (
          <Pagination
            pageIndex={tableState.pagination.pageIndex}
            pageSize={tableState.pagination.pageSize}
            pageCount={table.pageCount}
            canNextPage={table.canNextPage}
            canPreviousPage={table.canPreviousPage}
            onPageChange={table.setPageIndex}
            onPageSizeChange={table.setPageSize}
            pageSizeOptions={pageSizeOptions}
            totalRows={data.length}
          />
        ))}
    </div>
  )
}
