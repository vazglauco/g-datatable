import { useMemo, useCallback } from 'react'
import type { Data, Column, ColumnVisibilityState, Updater } from '../types'

export interface UseColumnVisibilityOptions<TData extends Data> {
  columns: Column<TData>[]
  columnVisibility: ColumnVisibilityState
  onColumnVisibilityChange: (updater: Updater<ColumnVisibilityState>) => void
  enableColumnVisibility?: boolean
}

export interface UseColumnVisibilityReturn<TData extends Data> {
  visibleColumns: Column<TData>[]
  columnVisibility: ColumnVisibilityState
  setColumnVisibility: (updater: Updater<ColumnVisibilityState>) => void
  toggleColumnVisibility: (columnId: string, value?: boolean) => void
  toggleAllColumnsVisible: (value?: boolean) => void
  resetColumnVisibility: () => void
  getIsColumnVisible: (columnId: string) => boolean
  getVisibleColumnCount: () => number
  getAllColumnsVisible: () => boolean
}

/**
 * Hook for column visibility functionality
 */
export function useColumnVisibility<TData extends Data>(
  options: UseColumnVisibilityOptions<TData>
): UseColumnVisibilityReturn<TData> {
  const {
    columns,
    columnVisibility,
    onColumnVisibilityChange,
    enableColumnVisibility = true,
  } = options

  // Filter visible columns
  const visibleColumns = useMemo(() => {
    if (!enableColumnVisibility) {
      return columns
    }

    return columns.filter((col) => {
      // If enableHiding is explicitly false, always show
      if (col.enableHiding === false) return true

      // Check visibility state (default to visible if not in state)
      return columnVisibility[col.id] !== false
    })
  }, [columns, columnVisibility, enableColumnVisibility])

  // Get visible column count
  const visibleColumnCount = useMemo(() => {
    return visibleColumns.length
  }, [visibleColumns])

  // Check if all columns are visible
  const allColumnsVisible = useMemo(() => {
    const hideableColumns = columns.filter((col) => col.enableHiding !== false)
    return hideableColumns.every((col) => columnVisibility[col.id] !== false)
  }, [columns, columnVisibility])

  // Set column visibility
  const setColumnVisibility = useCallback(
    (updater: Updater<ColumnVisibilityState>) => {
      if (!enableColumnVisibility) return
      onColumnVisibilityChange(updater)
    },
    [enableColumnVisibility, onColumnVisibilityChange]
  )

  // Toggle single column visibility
  const toggleColumnVisibility = useCallback(
    (columnId: string, value?: boolean) => {
      if (!enableColumnVisibility) return

      // Check if column allows hiding
      const column = columns.find((col) => col.id === columnId)
      if (column?.enableHiding === false) return

      onColumnVisibilityChange((old) => {
        const currentValue = old[columnId] !== false
        const newValue = value ?? !currentValue

        return {
          ...old,
          [columnId]: newValue,
        }
      })
    },
    [enableColumnVisibility, columns, onColumnVisibilityChange]
  )

  // Toggle all columns visible
  const toggleAllColumnsVisible = useCallback(
    (value?: boolean) => {
      if (!enableColumnVisibility) return

      const newValue = value ?? !allColumnsVisible

      const newVisibility: ColumnVisibilityState = {}
      columns.forEach((col) => {
        // Skip columns that can't be hidden
        if (col.enableHiding === false) return

        newVisibility[col.id] = newValue
      })

      onColumnVisibilityChange(newVisibility)
    },
    [
      enableColumnVisibility,
      allColumnsVisible,
      columns,
      onColumnVisibilityChange,
    ]
  )

  // Reset column visibility (show all)
  const resetColumnVisibility = useCallback(() => {
    onColumnVisibilityChange({})
  }, [onColumnVisibilityChange])

  // Check if a column is visible
  const getIsColumnVisible = useCallback(
    (columnId: string): boolean => {
      return columnVisibility[columnId] !== false
    },
    [columnVisibility]
  )

  // Get visible column count
  const getVisibleColumnCount = useCallback((): number => {
    return visibleColumnCount
  }, [visibleColumnCount])

  // Get all columns visible
  const getAllColumnsVisible = useCallback((): boolean => {
    return allColumnsVisible
  }, [allColumnsVisible])

  return {
    visibleColumns,
    columnVisibility,
    setColumnVisibility,
    toggleColumnVisibility,
    toggleAllColumnsVisible,
    resetColumnVisibility,
    getIsColumnVisible,
    getVisibleColumnCount,
    getAllColumnsVisible,
  }
}
