export interface Column<T = any> {
  key: keyof T | string
  header: string
  width?: number | string
  sortable?: boolean
  render?: (value: any, row: T) => React.ReactNode
}

export interface DataTableProps<T = any> {
  data: T[]
  columns: Column<T>[]
  className?: string
  onRowClick?: (row: T) => void
  loading?: boolean
  emptyMessage?: string
}

export interface SortConfig<T = any> {
  key: keyof T | null
  direction: 'asc' | 'desc'
}
