import { ReactNode } from 'react'

/**
 * Core types for the datatable library
 */

// Row identifier type
export type RowId = string | number

// Generic data type constraint
export type Data = Record<string, any>

/**
 * Column definition with full type safety
 */
export interface Column<TData extends Data = Data> {
  // Identity
  id: string
  accessorKey: keyof TData

  // Display
  header: string | ((props: HeaderContext<TData>) => ReactNode)
  cell?: (props: CellContext<TData>) => ReactNode
  footer?: string | ((props: FooterContext<TData>) => ReactNode)

  // Sizing
  size?: number
  minSize?: number
  maxSize?: number

  // Features
  enableSorting?: boolean
  enableFiltering?: boolean
  enableResizing?: boolean
  enableHiding?: boolean

  // Metadata
  meta?: Record<string, any>
}

/**
 * Sorting state
 */
export type SortDirection = 'asc' | 'desc'

export interface SortingState {
  id: string
  desc: boolean
}

/**
 * Pagination state
 */
export interface PaginationState {
  pageIndex: number
  pageSize: number
}

/**
 * Filter state
 */
export interface ColumnFilter {
  id: string
  value: any
}

export interface FilterState {
  columnFilters: ColumnFilter[]
  globalFilter: string
}

/**
 * Row selection state
 */
export type RowSelectionState = Record<RowId, boolean>

/**
 * Column visibility state
 */
export type ColumnVisibilityState = Record<string, boolean>

/**
 * Column sizing state
 */
export type ColumnSizingState = Record<string, number>

/**
 * Complete table state
 */
export interface TableState {
  sorting: SortingState[]
  pagination: PaginationState
  columnFilters: ColumnFilter[]
  globalFilter: string
  rowSelection: RowSelectionState
  columnVisibility: ColumnVisibilityState
  columnSizing: ColumnSizingState
}

/**
 * Updater type for state setters
 */
export type Updater<T> = T | ((old: T) => T)

/**
 * Context types for render functions
 */
export interface HeaderContext<TData extends Data = Data> {
  column: Column<TData>
  table: any // Will be TableInstance when defined
}

export interface CellContext<TData extends Data = Data> {
  row: Row<TData>
  column: Column<TData>
  value: any
  table: any // Will be TableInstance when defined
}

export interface FooterContext<TData extends Data = Data> {
  column: Column<TData>
  table: any // Will be TableInstance when defined
}

/**
 * Row model
 */
export interface Row<TData extends Data = Data> {
  id: RowId
  index: number
  original: TData
  getValue: (columnId: string) => any
  getIsSelected: () => boolean
  toggleSelected: (value?: boolean) => void
}

/**
 * Table options (configuration)
 */
export interface TableOptions<TData extends Data = Data> {
  // Data
  data: TData[]
  columns: Column<TData>[]

  // Get row ID
  getRowId?: (row: TData, index: number) => RowId

  // State (controlled)
  state?: Partial<TableState>

  // State change handlers
  onSortingChange?: (updater: Updater<SortingState[]>) => void
  onPaginationChange?: (updater: Updater<PaginationState>) => void
  onColumnFiltersChange?: (updater: Updater<ColumnFilter[]>) => void
  onGlobalFilterChange?: (updater: Updater<string>) => void
  onRowSelectionChange?: (updater: Updater<RowSelectionState>) => void
  onColumnVisibilityChange?: (updater: Updater<ColumnVisibilityState>) => void
  onColumnSizingChange?: (updater: Updater<ColumnSizingState>) => void

  // Initial state (uncontrolled)
  initialState?: Partial<TableState>

  // Feature flags
  enableSorting?: boolean
  enableMultiSort?: boolean
  enableFiltering?: boolean
  enableGlobalFilter?: boolean
  enableRowSelection?: boolean
  enableMultiRowSelection?: boolean
  enableColumnResizing?: boolean
  enableColumnVisibility?: boolean

  // Pagination options
  manualPagination?: boolean
  pageCount?: number

  // Sorting options
  manualSorting?: boolean
  sortingFns?: Record<string, SortingFn<TData>>

  // Filtering options
  manualFiltering?: boolean
  filterFns?: Record<string, FilterFn<TData>>
  globalFilterFn?: FilterFn<TData>

  // Callbacks
  onRowClick?: (row: Row<TData>) => void
}

/**
 * Sorting function type
 */
export type SortingFn<TData extends Data = Data> = (
  rowA: TData,
  rowB: TData,
  columnId: string
) => number

/**
 * Filter function type
 */
export type FilterFn<TData extends Data = Data> = (
  row: TData,
  columnId: string,
  filterValue: any
) => boolean
