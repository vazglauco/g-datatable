import { useMemo, useCallback } from 'react'
import type { Data, PaginationState, Updater } from '../types'

export interface UsePaginationOptions<TData extends Data> {
  data: TData[]
  pagination: PaginationState
  onPaginationChange: (updater: Updater<PaginationState>) => void
  manualPagination?: boolean
  pageCount?: number
}

export interface UsePaginationReturn<TData extends Data> {
  paginatedData: TData[]
  pagination: PaginationState
  setPagination: (updater: Updater<PaginationState>) => void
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
}

/**
 * Hook for pagination functionality
 */
export function usePagination<TData extends Data>(
  options: UsePaginationOptions<TData>
): UsePaginationReturn<TData> {
  const {
    data,
    pagination,
    onPaginationChange,
    manualPagination = false,
    pageCount: manualPageCount,
  } = options

  const { pageIndex, pageSize } = pagination

  // Calculate page count
  const pageCount = useMemo(() => {
    if (manualPagination && manualPageCount !== undefined) {
      return manualPageCount
    }
    return Math.ceil(data.length / pageSize)
  }, [data.length, pageSize, manualPagination, manualPageCount])

  // Paginate data (memoized)
  const paginatedData = useMemo(() => {
    if (manualPagination) {
      return data
    }

    const startRow = pageIndex * pageSize
    const endRow = startRow + pageSize

    return data.slice(startRow, endRow)
  }, [data, pageIndex, pageSize, manualPagination])

  // Can go to next page
  const canNextPage = useMemo(() => {
    return pageIndex < pageCount - 1
  }, [pageIndex, pageCount])

  // Can go to previous page
  const canPreviousPage = useMemo(() => {
    return pageIndex > 0
  }, [pageIndex])

  // Page options (for page selector dropdown)
  const pageOptions = useMemo(() => {
    return Array.from({ length: pageCount }, (_, i) => i)
  }, [pageCount])

  // Set pagination directly
  const setPagination = useCallback(
    (updater: Updater<PaginationState>) => {
      onPaginationChange(updater)
    },
    [onPaginationChange]
  )

  // Set page index
  const setPageIndex = useCallback(
    (index: number) => {
      onPaginationChange((old) => ({
        ...old,
        pageIndex: Math.max(0, Math.min(index, pageCount - 1)),
      }))
    },
    [onPaginationChange, pageCount]
  )

  // Set page size
  const setPageSize = useCallback(
    (size: number) => {
      const newPageCount = Math.ceil(data.length / size)
      onPaginationChange((old) => ({
        pageSize: size,
        pageIndex: Math.min(old.pageIndex, newPageCount - 1),
      }))
    },
    [onPaginationChange, data.length]
  )

  // Go to next page
  const nextPage = useCallback(() => {
    setPageIndex(pageIndex + 1)
  }, [setPageIndex, pageIndex])

  // Go to previous page
  const previousPage = useCallback(() => {
    setPageIndex(pageIndex - 1)
  }, [setPageIndex, pageIndex])

  // Go to first page
  const firstPage = useCallback(() => {
    setPageIndex(0)
  }, [setPageIndex])

  // Go to last page
  const lastPage = useCallback(() => {
    setPageIndex(pageCount - 1)
  }, [setPageIndex, pageCount])

  return {
    paginatedData,
    pagination,
    setPagination,
    setPageIndex,
    setPageSize,
    nextPage,
    previousPage,
    firstPage,
    lastPage,
    canNextPage,
    canPreviousPage,
    pageCount,
    pageOptions,
  }
}
