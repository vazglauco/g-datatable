import React from 'react'
import './Pagination.css'

export interface PaginationProps {
  pageIndex: number
  pageSize: number
  pageCount: number
  canNextPage: boolean
  canPreviousPage: boolean
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  showPageNumbers?: boolean
  totalRows?: number
}

export function Pagination({
  pageIndex,
  pageSize,
  pageCount,
  canNextPage,
  canPreviousPage,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  showPageSizeSelector = true,
  showPageNumbers = true,
  totalRows,
}: PaginationProps) {
  const startRow = pageIndex * pageSize + 1
  const endRow = Math.min((pageIndex + 1) * pageSize, totalRows ?? Infinity)

  // Generate page numbers to show (with ellipsis)
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxPagesToShow = 7

    if (pageCount <= maxPagesToShow) {
      // Show all pages
      for (let i = 0; i < pageCount; i++) {
        pages.push(i)
      }
    } else {
      // Show first, last, and pages around current
      pages.push(0) // First page

      if (pageIndex > 2) {
        pages.push('...')
      }

      const start = Math.max(1, pageIndex - 1)
      const end = Math.min(pageCount - 2, pageIndex + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (pageIndex < pageCount - 3) {
        pages.push('...')
      }

      pages.push(pageCount - 1) // Last page
    }

    return pages
  }

  return (
    <div className="g-pagination" role="navigation" aria-label="Pagination">
      {/* Page size selector */}
      {showPageSizeSelector && (
        <div className="g-pagination-size-selector">
          <label htmlFor="page-size-select">Rows per page:</label>
          <select
            id="page-size-select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="g-pagination-select"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Row count info */}
      {totalRows !== undefined && (
        <div className="g-pagination-info">
          Showing {startRow} to {endRow} of {totalRows} rows
        </div>
      )}

      {/* Page navigation */}
      <div className="g-pagination-controls">
        {/* First page button */}
        <button
          onClick={() => onPageChange(0)}
          disabled={!canPreviousPage}
          className="g-pagination-button"
          aria-label="Go to first page"
          title="First page"
        >
          «
        </button>

        {/* Previous page button */}
        <button
          onClick={() => onPageChange(pageIndex - 1)}
          disabled={!canPreviousPage}
          className="g-pagination-button"
          aria-label="Go to previous page"
          title="Previous page"
        >
          ‹
        </button>

        {/* Page numbers */}
        {showPageNumbers && (
          <div className="g-pagination-pages">
            {getPageNumbers().map((page, index) =>
              typeof page === 'number' ? (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`g-pagination-page ${
                    page === pageIndex ? 'active' : ''
                  }`}
                  aria-label={`Go to page ${page + 1}`}
                  aria-current={page === pageIndex ? 'page' : undefined}
                >
                  {page + 1}
                </button>
              ) : (
                <span key={`ellipsis-${index}`} className="g-pagination-ellipsis">
                  {page}
                </span>
              )
            )}
          </div>
        )}

        {/* Page input (if not showing page numbers) */}
        {!showPageNumbers && (
          <div className="g-pagination-input-wrapper">
            <span>Page</span>
            <input
              type="number"
              min={1}
              max={pageCount}
              value={pageIndex + 1}
              onChange={(e) => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0
                onPageChange(page)
              }}
              className="g-pagination-input"
              aria-label="Go to page"
            />
            <span>of {pageCount}</span>
          </div>
        )}

        {/* Next page button */}
        <button
          onClick={() => onPageChange(pageIndex + 1)}
          disabled={!canNextPage}
          className="g-pagination-button"
          aria-label="Go to next page"
          title="Next page"
        >
          ›
        </button>

        {/* Last page button */}
        <button
          onClick={() => onPageChange(pageCount - 1)}
          disabled={!canNextPage}
          className="g-pagination-button"
          aria-label="Go to last page"
          title="Last page"
        >
          »
        </button>
      </div>
    </div>
  )
}
