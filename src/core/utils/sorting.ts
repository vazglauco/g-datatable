import type { Data, SortingState } from '../types'

export const sortingFns = {
  alphanumeric: <TData extends Data>(
    rowA: TData,
    rowB: TData,
    columnId: string
  ): number => {
    const a = rowA[columnId]
    const b = rowB[columnId]
    return compareBasic(a, b)
  },

  text: <TData extends Data>(
    rowA: TData,
    rowB: TData,
    columnId: string
  ): number => {
    const a = String(rowA[columnId] ?? '').toLowerCase()
    const b = String(rowB[columnId] ?? '').toLowerCase()
    return compareBasic(a, b)
  },

  number: <TData extends Data>(
    rowA: TData,
    rowB: TData,
    columnId: string
  ): number => {
    const a = Number(rowA[columnId])
    const b = Number(rowB[columnId])

    if (isNaN(a)) return isNaN(b) ? 0 : 1
    if (isNaN(b)) return -1

    return a - b
  },

  datetime: <TData extends Data>(
    rowA: TData,
    rowB: TData,
    columnId: string
  ): number => {
    const a = new Date(rowA[columnId])
    const b = new Date(rowB[columnId])
    return a.getTime() - b.getTime()
  },

  boolean: <TData extends Data>(
    rowA: TData,
    rowB: TData,
    columnId: string
  ): number => {
    const a = rowA[columnId] ? 1 : 0
    const b = rowB[columnId] ? 1 : 0
    return a - b
  },
}

function compareBasic(a: any, b: any): number {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (a === b) return 0
  return a > b ? 1 : -1
}

export function sortData<TData extends Data>(
  data: TData[],
  sorting: SortingState[],
  customSortingFns: Record<string, (rowA: TData, rowB: TData, columnId: string) => number> = {}
): TData[] {
  if (!sorting.length) return data

  const sortedData = [...data]

  sortedData.sort((rowA, rowB) => {
    for (const sort of sorting) {
      const sortFn = customSortingFns[sort.id] || sortingFns.alphanumeric
      let result = sortFn(rowA, rowB, sort.id)

      if (sort.desc) {
        result = result * -1
      }

      if (result !== 0) {
        return result
      }
    }

    return 0
  })

  return sortedData
}

export function getNextSortDirection(
  currentDesc: boolean | undefined,
  desc: boolean = true
): boolean | undefined {
  if (currentDesc === undefined) return false
  if (currentDesc === false) return true
  return undefined
}

export function getToggleSortingHandler(
  columnId: string,
  currentSorting: SortingState[],
  multiSort: boolean = false,
  desc: boolean = true
): SortingState[] {
  const existingSortIndex = currentSorting.findIndex((s) => s.id === columnId)
  let newSorting: SortingState[] = []

  if (existingSortIndex > -1) {
    const existingSort = currentSorting[existingSortIndex]
    const nextDesc = getNextSortDirection(existingSort.desc, desc)

    if (nextDesc === undefined) {
      newSorting = currentSorting.filter((_, i) => i !== existingSortIndex)
    } else {
      newSorting = [...currentSorting]
      newSorting[existingSortIndex] = { id: columnId, desc: nextDesc }
    }
  } else {
    const newSort: SortingState = { id: columnId, desc: false }

    if (multiSort) {
      newSorting = [...currentSorting, newSort]
    } else {
      newSorting = [newSort]
    }
  }

  return newSorting
}
