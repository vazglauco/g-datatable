import { useMemo, useCallback } from 'react'
import type { Data, RowId, RowSelectionState, Updater } from '../types'

export interface UseRowSelectionOptions<TData extends Data> {
  data: TData[]
  rowSelection: RowSelectionState
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => void
  enableRowSelection?: boolean
  enableMultiRowSelection?: boolean
  getRowId?: (row: TData, index: number) => RowId
}

export interface UseRowSelectionReturn {
  rowSelection: RowSelectionState
  setRowSelection: (updater: Updater<RowSelectionState>) => void
  toggleRowSelected: (rowId: RowId, value?: boolean) => void
  toggleAllRowsSelected: (value?: boolean) => void
  resetRowSelection: () => void
  getIsRowSelected: (rowId: RowId) => boolean
  getIsSomeRowsSelected: () => boolean
  getIsAllRowsSelected: () => boolean
  getSelectedRowIds: () => RowId[]
  getSelectedRowCount: () => number
}

/**
 * Hook for row selection functionality
 */
export function useRowSelection<TData extends Data>(
  options: UseRowSelectionOptions<TData>
): UseRowSelectionReturn {
  const {
    data,
    rowSelection,
    onRowSelectionChange,
    enableRowSelection = true,
    enableMultiRowSelection = true,
    getRowId = (_, index) => index,
  } = options

  // Get all row IDs
  const allRowIds = useMemo(() => {
    return data.map((row, index) => getRowId(row, index))
  }, [data, getRowId])

  // Get selected row IDs
  const selectedRowIds = useMemo(() => {
    return Object.entries(rowSelection)
      .filter(([, selected]) => selected)
      .map(([id]) => (isNaN(Number(id)) ? id : Number(id)))
  }, [rowSelection])

  // Get selected row count
  const selectedRowCount = useMemo(() => {
    return selectedRowIds.length
  }, [selectedRowIds])

  // Check if some rows are selected
  const isSomeRowsSelected = useMemo(() => {
    return selectedRowCount > 0 && selectedRowCount < allRowIds.length
  }, [selectedRowCount, allRowIds.length])

  // Check if all rows are selected
  const isAllRowsSelected = useMemo(() => {
    return allRowIds.length > 0 && selectedRowCount === allRowIds.length
  }, [selectedRowCount, allRowIds.length])

  // Set row selection
  const setRowSelection = useCallback(
    (updater: Updater<RowSelectionState>) => {
      if (!enableRowSelection) return
      onRowSelectionChange(updater)
    },
    [enableRowSelection, onRowSelectionChange]
  )

  // Toggle single row selection
  const toggleRowSelected = useCallback(
    (rowId: RowId, value?: boolean) => {
      if (!enableRowSelection) return

      onRowSelectionChange((old) => {
        const currentValue = old[rowId] ?? false
        const newValue = value ?? !currentValue

        if (!enableMultiRowSelection && newValue) {
          // Single selection mode: clear others
          return { [rowId]: true }
        }

        // Multi selection mode: update only this row
        const updated = { ...old }
        if (newValue) {
          updated[rowId] = true
        } else {
          delete updated[rowId]
        }
        return updated
      })
    },
    [enableRowSelection, enableMultiRowSelection, onRowSelectionChange]
  )

  // Toggle all rows selection
  const toggleAllRowsSelected = useCallback(
    (value?: boolean) => {
      if (!enableRowSelection || !enableMultiRowSelection) return

      const newValue = value ?? !isAllRowsSelected

      if (newValue) {
        // Select all
        const newSelection: RowSelectionState = {}
        allRowIds.forEach((id) => {
          newSelection[id] = true
        })
        onRowSelectionChange(newSelection)
      } else {
        // Deselect all
        onRowSelectionChange({})
      }
    },
    [
      enableRowSelection,
      enableMultiRowSelection,
      isAllRowsSelected,
      allRowIds,
      onRowSelectionChange,
    ]
  )

  // Reset row selection
  const resetRowSelection = useCallback(() => {
    onRowSelectionChange({})
  }, [onRowSelectionChange])

  // Check if a row is selected
  const getIsRowSelected = useCallback(
    (rowId: RowId): boolean => {
      return rowSelection[rowId] ?? false
    },
    [rowSelection]
  )

  // Get selected row IDs
  const getSelectedRowIds = useCallback((): RowId[] => {
    return selectedRowIds
  }, [selectedRowIds])

  // Get selected row count
  const getSelectedRowCount = useCallback((): number => {
    return selectedRowCount
  }, [selectedRowCount])

  // Get some rows selected
  const getIsSomeRowsSelected = useCallback((): boolean => {
    return isSomeRowsSelected
  }, [isSomeRowsSelected])

  // Get all rows selected
  const getIsAllRowsSelected = useCallback((): boolean => {
    return isAllRowsSelected
  }, [isAllRowsSelected])

  return {
    rowSelection,
    setRowSelection,
    toggleRowSelected,
    toggleAllRowsSelected,
    resetRowSelection,
    getIsRowSelected,
    getIsSomeRowsSelected,
    getIsAllRowsSelected,
    getSelectedRowIds,
    getSelectedRowCount,
  }
}
