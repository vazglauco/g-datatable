import { useMemo, useCallback, useState, useEffect } from 'react'
import type { Data, ColumnFilter, Updater } from '../types'
import { filterData, globalFilterData, debounce } from '../utils/filtering'

export interface UseFiltersOptions<TData extends Data> {
  data: TData[]
  columnFilters: ColumnFilter[]
  globalFilter: string
  onColumnFiltersChange: (updater: Updater<ColumnFilter[]>) => void
  onGlobalFilterChange: (updater: Updater<string>) => void
  enableFiltering?: boolean
  enableGlobalFilter?: boolean
  manualFiltering?: boolean
  filterFns?: Record<
    string,
    (row: TData, columnId: string, filterValue: any) => boolean
  >
  globalFilterFn?: (row: TData, columnId: string, filterValue: any) => boolean
  debounceMs?: number
}

export interface UseFiltersReturn<TData extends Data> {
  filteredData: TData[]
  columnFilters: ColumnFilter[]
  globalFilter: string
  debouncedGlobalFilter: string
  setColumnFilters: (updater: Updater<ColumnFilter[]>) => void
  setGlobalFilter: (updater: Updater<string>) => void
  setColumnFilter: (columnId: string, value: any) => void
  removeColumnFilter: (columnId: string) => void
  resetColumnFilters: () => void
  resetGlobalFilter: () => void
  resetFilters: () => void
  getColumnFilter: (columnId: string) => any
}

/**
 * Hook for filtering functionality (column filters + global search)
 */
export function useFilters<TData extends Data>(
  options: UseFiltersOptions<TData>
): UseFiltersReturn<TData> {
  const {
    data,
    columnFilters,
    globalFilter,
    onColumnFiltersChange,
    onGlobalFilterChange,
    enableFiltering = true,
    enableGlobalFilter = true,
    manualFiltering = false,
    filterFns = {},
    debounceMs = 300,
  } = options

  // Debounced global filter
  const [debouncedGlobalFilter, setDebouncedGlobalFilter] = useState(globalFilter)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedGlobalFilter(globalFilter)
    }, debounceMs)

    return () => clearTimeout(handler)
  }, [globalFilter, debounceMs])

  // Apply column filters
  const columnFilteredData = useMemo(() => {
    if (!enableFiltering || manualFiltering) {
      return data
    }

    return filterData(data, columnFilters, filterFns)
  }, [data, columnFilters, enableFiltering, manualFiltering, filterFns])

  // Apply global filter
  const filteredData = useMemo(() => {
    if (!enableGlobalFilter || manualFiltering || !debouncedGlobalFilter) {
      return columnFilteredData
    }

    // Get all column IDs for global search
    const columnIds = Array.from(
      new Set([
        ...columnFilters.map((f) => f.id),
        ...Object.keys(data[0] || {}),
      ])
    )

    return globalFilterData(columnFilteredData, debouncedGlobalFilter, columnIds)
  }, [
    columnFilteredData,
    debouncedGlobalFilter,
    enableGlobalFilter,
    manualFiltering,
    columnFilters,
    data,
  ])

  // Set column filters
  const setColumnFilters = useCallback(
    (updater: Updater<ColumnFilter[]>) => {
      onColumnFiltersChange(updater)
    },
    [onColumnFiltersChange]
  )

  // Set global filter
  const setGlobalFilter = useCallback(
    (updater: Updater<string>) => {
      onGlobalFilterChange(updater)
    },
    [onGlobalFilterChange]
  )

  // Set a single column filter
  const setColumnFilter = useCallback(
    (columnId: string, value: any) => {
      onColumnFiltersChange((old) => {
        const existingIndex = old.findIndex((f) => f.id === columnId)

        if (value === undefined || value === null || value === '') {
          // Remove filter if value is empty
          if (existingIndex > -1) {
            return old.filter((_, i) => i !== existingIndex)
          }
          return old
        }

        const newFilter: ColumnFilter = { id: columnId, value }

        if (existingIndex > -1) {
          // Update existing filter
          const updated = [...old]
          updated[existingIndex] = newFilter
          return updated
        }

        // Add new filter
        return [...old, newFilter]
      })
    },
    [onColumnFiltersChange]
  )

  // Remove a column filter
  const removeColumnFilter = useCallback(
    (columnId: string) => {
      onColumnFiltersChange((old) => old.filter((f) => f.id !== columnId))
    },
    [onColumnFiltersChange]
  )

  // Reset column filters
  const resetColumnFilters = useCallback(() => {
    onColumnFiltersChange([])
  }, [onColumnFiltersChange])

  // Reset global filter
  const resetGlobalFilter = useCallback(() => {
    onGlobalFilterChange('')
  }, [onGlobalFilterChange])

  // Reset all filters
  const resetFilters = useCallback(() => {
    resetColumnFilters()
    resetGlobalFilter()
  }, [resetColumnFilters, resetGlobalFilter])

  // Get a column filter value
  const getColumnFilter = useCallback(
    (columnId: string): any => {
      const filter = columnFilters.find((f) => f.id === columnId)
      return filter?.value
    },
    [columnFilters]
  )

  return {
    filteredData,
    columnFilters,
    globalFilter,
    debouncedGlobalFilter,
    setColumnFilters,
    setGlobalFilter,
    setColumnFilter,
    removeColumnFilter,
    resetColumnFilters,
    resetGlobalFilter,
    resetFilters,
    getColumnFilter,
  }
}
