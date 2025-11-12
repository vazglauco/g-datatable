import type { Data, ColumnFilter } from '../types'

/**
 * Built-in filter functions
 */

export const filterFns = {
  /**
   * Includes filter (case-insensitive substring)
   */
  includesString: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: string
  ): boolean => {
    const value = String(row[columnId] ?? '').toLowerCase()
    const filter = String(filterValue).toLowerCase()
    return value.includes(filter)
  },

  /**
   * Equals filter (exact match)
   */
  equals: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: any
  ): boolean => {
    return row[columnId] === filterValue
  },

  /**
   * Number range filter
   */
  inNumberRange: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: [number, number]
  ): boolean => {
    const value = Number(row[columnId])
    const [min, max] = filterValue
    return value >= min && value <= max
  },

  /**
   * Array includes filter
   */
  arrIncludes: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: any
  ): boolean => {
    const arr = row[columnId]
    if (!Array.isArray(arr)) return false
    return arr.includes(filterValue)
  },

  /**
   * Array includes some
   */
  arrIncludesSome: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: any[]
  ): boolean => {
    const arr = row[columnId]
    if (!Array.isArray(arr)) return false
    return filterValue.some((val) => arr.includes(val))
  },

  /**
   * Array includes all
   */
  arrIncludesAll: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: any[]
  ): boolean => {
    const arr = row[columnId]
    if (!Array.isArray(arr)) return false
    return filterValue.every((val) => arr.includes(val))
  },

  /**
   * Between filter (numbers or dates)
   */
  between: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: [any, any]
  ): boolean => {
    const value = row[columnId]
    const [min, max] = filterValue
    return value >= min && value <= max
  },

  /**
   * Greater than
   */
  greaterThan: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: number
  ): boolean => {
    return Number(row[columnId]) > filterValue
  },

  /**
   * Less than
   */
  lessThan: <TData extends Data>(
    row: TData,
    columnId: string,
    filterValue: number
  ): boolean => {
    return Number(row[columnId]) < filterValue
  },
}

/**
 * Apply column filters to data
 */
export function filterData<TData extends Data>(
  data: TData[],
  columnFilters: ColumnFilter[],
  filterFnsMap: Record<
    string,
    (row: TData, columnId: string, filterValue: any) => boolean
  > = {}
): TData[] {
  if (!columnFilters.length) return data

  return data.filter((row) => {
    return columnFilters.every((filter) => {
      const filterFn = filterFnsMap[filter.id] || filterFns.includesString
      return filterFn(row, filter.id, filter.value)
    })
  })
}

/**
 * Apply global filter to data (searches across all columns)
 */
export function globalFilterData<TData extends Data>(
  data: TData[],
  globalFilter: string,
  columns: string[]
): TData[] {
  if (!globalFilter) return data

  const searchTerm = globalFilter.toLowerCase()

  return data.filter((row) => {
    return columns.some((columnId) => {
      const value = String(row[columnId] ?? '').toLowerCase()
      return value.includes(searchTerm)
    })
  })
}

/**
 * Debounce utility for filter inputs
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(later, wait)
  }
}
