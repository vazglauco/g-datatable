import type { Data, Column } from '../types'

/**
 * Export utilities for CSV and JSON
 */

/**
 * Convert data to CSV format
 */
export function exportToCSV<TData extends Data>(
  data: TData[],
  columns: Column<TData>[],
  filename: string = 'export.csv'
): void {
  if (!data.length) return

  // Generate headers
  const headers = columns.map((col) =>
    typeof col.header === 'string' ? col.header : col.id
  )

  // Generate rows
  const rows = data.map((row) => {
    return columns.map((col) => {
      const value = row[col.accessorKey]
      return escapeCSVValue(value)
    })
  })

  // Combine headers and rows
  const csvContent = [headers, ...rows]
    .map((row) => row.join(','))
    .join('\n')

  // Download file
  downloadFile(csvContent, filename, 'text/csv;charset=utf-8;')
}

/**
 * Convert data to JSON format
 */
export function exportToJSON<TData extends Data>(
  data: TData[],
  filename: string = 'export.json',
  pretty: boolean = true
): void {
  const jsonContent = JSON.stringify(data, null, pretty ? 2 : 0)
  downloadFile(jsonContent, filename, 'application/json;charset=utf-8;')
}

/**
 * Copy data to clipboard as TSV (tab-separated values)
 */
export async function copyToClipboard<TData extends Data>(
  data: TData[],
  columns: Column<TData>[]
): Promise<void> {
  if (!data.length) return

  // Generate headers
  const headers = columns.map((col) =>
    typeof col.header === 'string' ? col.header : col.id
  )

  // Generate rows
  const rows = data.map((row) => {
    return columns.map((col) => {
      const value = row[col.accessorKey]
      return String(value ?? '')
    })
  })

  // Combine headers and rows with tabs
  const tsvContent = [headers, ...rows].map((row) => row.join('\t')).join('\n')

  // Copy to clipboard
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(tsvContent)
  } else {
    // Fallback for older browsers
    const textarea = document.createElement('textarea')
    textarea.value = tsvContent
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}

/**
 * Escape CSV value (handle quotes, commas, newlines)
 */
function escapeCSVValue(value: any): string {
  if (value == null) return ''

  const str = String(value)

  // If contains comma, quote, or newline, wrap in quotes and escape quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }

  return str
}

/**
 * Download file helper
 */
function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'

  document.body.appendChild(link)
  link.click()

  // Cleanup
  setTimeout(() => {
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, 100)
}

/**
 * Export selected rows only
 */
export function exportSelectedRows<TData extends Data>(
  data: TData[],
  selectedRowIds: Set<string | number>,
  columns: Column<TData>[],
  format: 'csv' | 'json',
  filename?: string
): void {
  const selectedData = data.filter((_, index) => selectedRowIds.has(index))

  if (format === 'csv') {
    exportToCSV(selectedData, columns, filename)
  } else {
    exportToJSON(selectedData, filename)
  }
}
