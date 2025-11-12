import { useMemo, useCallback } from 'react'
import type { Data, SortingState, Updater } from '../types'
import { sortData, getToggleSortingHandler } from '../utils/sorting'

export interface UseSortOptions<TData extends Data> {
  data: TData[]
  sorting: SortingState[]
  onSortingChange: (updater: Updater<SortingState[]>) => void
  enableSorting?: boolean
  enableMultiSort?: boolean
  manualSorting?: boolean
  sortingFns?: Record<string, (rowA: TData, rowB: TData, columnId: string) => number>
}

export interface UseSortReturn<TData extends Data> {
  sortedData: TData[]
  sorting: SortingState[]
  toggleSorting: (columnId: string, desc?: boolean, multi?: boolean) => void
  setSorting: (updater: Updater<SortingState[]>) => void
  resetSorting: () => void
  getIsSorted: (columnId: string) => false | 'asc' | 'desc'
  getSortIndex: (columnId: string) => number
}

/**
 * Hook for sorting functionality
 */
export function useSort<TData extends Data>(
  options: UseSortOptions<TData>
): UseSortReturn<TData> {
  const {
    data,
    sorting,
    onSortingChange,
    enableSorting = true,
    enableMultiSort = true,
    manualSorting = false,
    sortingFns = {},
  } = options

  // Sort data (memoized)
  const sortedData = useMemo(() => {
    if (!enableSorting || manualSorting) {
      return data
    }

    return sortData(data, sorting, sortingFns)
  }, [data, sorting, enableSorting, manualSorting, sortingFns])

  // Toggle sorting for a column
  const toggleSorting = useCallback(
    (columnId: string, desc?: boolean, multi?: boolean) => {
      if (!enableSorting) return

      const useMulti = multi ?? enableMultiSort

      onSortingChange((old) => {
        return getToggleSortingHandler(columnId, old, useMulti, desc ?? true)
      })
    },
    [enableSorting, enableMultiSort, onSortingChange]
  )

  // Set sorting directly
  const setSorting = useCallback(
    (updater: Updater<SortingState[]>) => {
      onSortingChange(updater)
    },
    [onSortingChange]
  )

  // Reset sorting
  const resetSorting = useCallback(() => {
    onSortingChange([])
  }, [onSortingChange])

  // Check if column is sorted
  const getIsSorted = useCallback(
    (columnId: string): false | 'asc' | 'desc' => {
      const sort = sorting.find((s) => s.id === columnId)
      if (!sort) return false
      return sort.desc ? 'desc' : 'asc'
    },
    [sorting]
  )

  // Get sort index for multi-sort
  const getSortIndex = useCallback(
    (columnId: string): number => {
      return sorting.findIndex((s) => s.id === columnId)
    },
    [sorting]
  )

  return {
    sortedData,
    sorting,
    toggleSorting,
    setSorting,
    resetSorting,
    getIsSorted,
    getSortIndex,
  }
}
