import { useState, useMemo, useCallback } from 'react'
import type {
  Data,
  Column,
  Row,
  TableOptions,
  TableState,
  RowId,
  Updater,
} from '../types'
import { useSort } from './useSort'
import { usePagination } from './usePagination'
import { useFilters } from './useFilters'
import { useRowSelection } from './useRowSelection'
import { useColumnVisibility } from './useColumnVisibility'
import { exportToCSV, exportToJSON, copyToClipboard } from '../utils/export'

export interface TableInstance<TData extends Data = Data> {
  // Data
  rows: Row<TData>[]
  data: TData[]
  columns: Column<TData>[]
  allColumns: Column<TData>[]

  // State
  getState: () => TableState

  // Sorting
  toggleSorting: (columnId: string, desc?: boolean, multi?: boolean) => void
  setSorting: (updater: Updater<TableState['sorting']>) => void
  resetSorting: () => void
  getIsSorted: (columnId: string) => false | 'asc' | 'desc'
  getSortIndex: (columnId: string) => number

  // Pagination
  setPageIndex: (index: number) => void
  setPageSize: (size: number) => void
  nextPage: () => void
  previousPage: () => void
  firstPage: () => void
  lastPage: () => void
  canNextPage: boolean
  canPreviousPage: boolean
  pageCount: number
  pageOptions: number[]

  // Filtering
  setColumnFilter: (columnId: string, value: any) => void
  setGlobalFilter: (value: string) => void
  removeColumnFilter: (columnId: string) => void
  resetColumnFilters: () => void
  resetGlobalFilter: () => void
  resetFilters: () => void
  getColumnFilter: (columnId: string) => any

  // Row Selection
  toggleRowSelected: (rowId: RowId, value?: boolean) => void
  toggleAllRowsSelected: (value?: boolean) => void
  resetRowSelection: () => void
  getIsRowSelected: (rowId: RowId) => boolean
  getIsSomeRowsSelected: () => boolean
  getIsAllRowsSelected: () => boolean
  getSelectedRowIds: () => RowId[]
  getSelectedRowCount: () => number

  // Column Visibility
  toggleColumnVisibility: (columnId: string, value?: boolean) => void
  toggleAllColumnsVisible: (value?: boolean) => void
  resetColumnVisibility: () => void
  getIsColumnVisible: (columnId: string) => boolean
  getVisibleColumnCount: () => number
  getAllColumnsVisible: () => boolean

  // Export
  exportToCSV: (filename?: string) => void
  exportToJSON: (filename?: string) => void
  copyToClipboard: () => Promise<void>

  // Utilities
  getRow: (id: RowId) => Row<TData> | undefined
  getColumn: (id: string) => Column<TData> | undefined
}

/**
 * Main table instance hook - orchestrates all features
 */
export function useTableInstance<TData extends Data>(
  options: TableOptions<TData>
): TableInstance<TData> {
  const {
    data,
    columns,
    getRowId = (_, index) => index,
    state: controlledState,
    onSortingChange,
    onPaginationChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onRowSelectionChange,
    onColumnVisibilityChange,
    initialState = {},
    enableSorting = true,
    enableMultiSort = true,
    enableFiltering = true,
    enableGlobalFilter = true,
    enableRowSelection = true,
    enableMultiRowSelection = true,
    enableColumnVisibility = true,
    manualPagination = false,
    manualSorting = false,
    manualFiltering = false,
    pageCount: manualPageCount,
    sortingFns = {},
    filterFns = {},
    onRowClick,
  } = options

  // Internal state (uncontrolled)
  const [internalSorting, setInternalSorting] = useState<TableState['sorting']>(
    initialState.sorting ?? []
  )
  const [internalPagination, setInternalPagination] = useState<
    TableState['pagination']
  >(
    initialState.pagination ?? {
      pageIndex: 0,
      pageSize: 10,
    }
  )
  const [internalColumnFilters, setInternalColumnFilters] = useState<
    TableState['columnFilters']
  >(initialState.columnFilters ?? [])
  const [internalGlobalFilter, setInternalGlobalFilter] = useState<string>(
    initialState.globalFilter ?? ''
  )
  const [internalRowSelection, setInternalRowSelection] = useState<
    TableState['rowSelection']
  >(initialState.rowSelection ?? {})
  const [internalColumnVisibility, setInternalColumnVisibility] = useState<
    TableState['columnVisibility']
  >(initialState.columnVisibility ?? {})

  // Use controlled state if provided, else internal
  const sorting = controlledState?.sorting ?? internalSorting
  const pagination = controlledState?.pagination ?? internalPagination
  const columnFilters = controlledState?.columnFilters ?? internalColumnFilters
  const globalFilter = controlledState?.globalFilter ?? internalGlobalFilter
  const rowSelection = controlledState?.rowSelection ?? internalRowSelection
  const columnVisibility =
    controlledState?.columnVisibility ?? internalColumnVisibility

  // State setters (controlled or internal)
  const setSorting = onSortingChange ?? setInternalSorting
  const setPagination = onPaginationChange ?? setInternalPagination
  const setColumnFilters = onColumnFiltersChange ?? setInternalColumnFilters
  const setGlobalFilter = onGlobalFilterChange ?? setInternalGlobalFilter
  const setRowSelection = onRowSelectionChange ?? setInternalRowSelection
  const setColumnVisibility =
    onColumnVisibilityChange ?? setInternalColumnVisibility

  // Column visibility
  const columnVisibilityHook = useColumnVisibility({
    columns,
    columnVisibility,
    onColumnVisibilityChange: setColumnVisibility,
    enableColumnVisibility,
  })

  const visibleColumns = columnVisibilityHook.visibleColumns

  // Filtering
  const filtersHook = useFilters({
    data,
    columnFilters,
    globalFilter,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    enableFiltering,
    enableGlobalFilter,
    manualFiltering,
    filterFns,
  })

  // Sorting
  const sortHook = useSort({
    data: filtersHook.filteredData,
    sorting,
    onSortingChange: setSorting,
    enableSorting,
    enableMultiSort,
    manualSorting,
    sortingFns,
  })

  // Pagination
  const paginationHook = usePagination({
    data: sortHook.sortedData,
    pagination,
    onPaginationChange: setPagination,
    manualPagination,
    pageCount: manualPageCount,
  })

  // Row selection
  const selectionHook = useRowSelection({
    data: paginationHook.paginatedData,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    enableRowSelection,
    enableMultiRowSelection,
    getRowId,
  })

  // Build row models
  const rows = useMemo((): Row<TData>[] => {
    return paginationHook.paginatedData.map((rowData, index) => {
      const id = getRowId(rowData, index)

      return {
        id,
        index,
        original: rowData,
        getValue: (columnId: string) => rowData[columnId],
        getIsSelected: () => selectionHook.getIsRowSelected(id),
        toggleSelected: (value?: boolean) =>
          selectionHook.toggleRowSelected(id, value),
      }
    })
  }, [paginationHook.paginatedData, getRowId, selectionHook])

  // Get current state
  const getState = useCallback((): TableState => {
    return {
      sorting,
      pagination,
      columnFilters,
      globalFilter,
      rowSelection,
      columnVisibility,
      columnSizing: {}, // TODO: implement column sizing
    }
  }, [
    sorting,
    pagination,
    columnFilters,
    globalFilter,
    rowSelection,
    columnVisibility,
  ])

  // Export functions
  const handleExportToCSV = useCallback(
    (filename?: string) => {
      exportToCSV(sortHook.sortedData, visibleColumns, filename)
    },
    [sortHook.sortedData, visibleColumns]
  )

  const handleExportToJSON = useCallback(
    (filename?: string) => {
      exportToJSON(sortHook.sortedData, filename)
    },
    [sortHook.sortedData]
  )

  const handleCopyToClipboard = useCallback(async () => {
    await copyToClipboard(sortHook.sortedData, visibleColumns)
  }, [sortHook.sortedData, visibleColumns])

  // Get row by ID
  const getRow = useCallback(
    (id: RowId): Row<TData> | undefined => {
      return rows.find((row) => row.id === id)
    },
    [rows]
  )

  // Get column by ID
  const getColumn = useCallback(
    (id: string): Column<TData> | undefined => {
      return visibleColumns.find((col) => col.id === id)
    },
    [visibleColumns]
  )

  return {
    // Data
    rows,
    data: paginationHook.paginatedData,
    columns: visibleColumns,
    allColumns: columns,

    // State
    getState,

    // Sorting
    toggleSorting: sortHook.toggleSorting,
    setSorting: sortHook.setSorting,
    resetSorting: sortHook.resetSorting,
    getIsSorted: sortHook.getIsSorted,
    getSortIndex: sortHook.getSortIndex,

    // Pagination
    setPageIndex: paginationHook.setPageIndex,
    setPageSize: paginationHook.setPageSize,
    nextPage: paginationHook.nextPage,
    previousPage: paginationHook.previousPage,
    firstPage: paginationHook.firstPage,
    lastPage: paginationHook.lastPage,
    canNextPage: paginationHook.canNextPage,
    canPreviousPage: paginationHook.canPreviousPage,
    pageCount: paginationHook.pageCount,
    pageOptions: paginationHook.pageOptions,

    // Filtering
    setColumnFilter: filtersHook.setColumnFilter,
    setGlobalFilter: filtersHook.setGlobalFilter,
    removeColumnFilter: filtersHook.removeColumnFilter,
    resetColumnFilters: filtersHook.resetColumnFilters,
    resetGlobalFilter: filtersHook.resetGlobalFilter,
    resetFilters: filtersHook.resetFilters,
    getColumnFilter: filtersHook.getColumnFilter,

    // Row Selection
    toggleRowSelected: selectionHook.toggleRowSelected,
    toggleAllRowsSelected: selectionHook.toggleAllRowsSelected,
    resetRowSelection: selectionHook.resetRowSelection,
    getIsRowSelected: selectionHook.getIsRowSelected,
    getIsSomeRowsSelected: selectionHook.getIsSomeRowsSelected,
    getIsAllRowsSelected: selectionHook.getIsAllRowsSelected,
    getSelectedRowIds: selectionHook.getSelectedRowIds,
    getSelectedRowCount: selectionHook.getSelectedRowCount,

    // Column Visibility
    toggleColumnVisibility: columnVisibilityHook.toggleColumnVisibility,
    toggleAllColumnsVisible: columnVisibilityHook.toggleAllColumnsVisible,
    resetColumnVisibility: columnVisibilityHook.resetColumnVisibility,
    getIsColumnVisible: columnVisibilityHook.getIsColumnVisible,
    getVisibleColumnCount: columnVisibilityHook.getVisibleColumnCount,
    getAllColumnsVisible: columnVisibilityHook.getAllColumnsVisible,

    // Export
    exportToCSV: handleExportToCSV,
    exportToJSON: handleExportToJSON,
    copyToClipboard: handleCopyToClipboard,

    // Utilities
    getRow,
    getColumn,
  }
}
