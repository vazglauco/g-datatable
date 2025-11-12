import type { Meta, StoryObj } from '@storybook/react'
import { useTableInstance } from '../src/core/hooks'
import type { Column } from '../src/core/types'

interface Product {
  id: number
  name: string
  price: number
  stock: number
  category: string
}

const sampleData: Product[] = [
  { id: 1, name: 'Laptop', price: 999, stock: 15, category: 'Electronics' },
  { id: 2, name: 'Mouse', price: 29, stock: 50, category: 'Electronics' },
  { id: 3, name: 'Keyboard', price: 79, stock: 30, category: 'Electronics' },
  { id: 4, name: 'Monitor', price: 299, stock: 20, category: 'Electronics' },
  { id: 5, name: 'Desk', price: 199, stock: 10, category: 'Furniture' },
  { id: 6, name: 'Chair', price: 149, stock: 25, category: 'Furniture' },
]

const columns: Column<Product>[] = [
  { id: 'id', accessorKey: 'id', header: 'ID' },
  { id: 'name', accessorKey: 'name', header: 'Product' },
  { id: 'price', accessorKey: 'price', header: 'Price' },
  { id: 'stock', accessorKey: 'stock', header: 'Stock' },
  { id: 'category', accessorKey: 'category', header: 'Category' },
]

function HeadlessTableBasic() {
  const table = useTableInstance({
    data: sampleData,
    columns,
  })

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <h3>Basic Headless Table</h3>

      <input
        value={table.getState().globalFilter}
        onChange={(e) => table.setGlobalFilter(e.target.value)}
        placeholder="Search products..."
        style={{
          width: '100%',
          padding: '10px',
          marginBottom: '16px',
          border: '1px solid #ddd',
          borderRadius: '4px',
        }}
      />

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5' }}>
            {table.columns.map((column) => (
              <th
                key={column.id}
                onClick={() => table.toggleSorting(column.id)}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '2px solid #ddd',
                }}
              >
                {column.header}
                {table.getIsSorted(column.id) === 'asc' && ' ↑'}
                {table.getIsSorted(column.id) === 'desc' && ' ↓'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr
              key={row.id}
              style={{
                borderBottom: '1px solid #eee',
                backgroundColor: row.getIsSelected() ? '#e3f2fd' : 'white',
              }}
            >
              {table.columns.map((column) => (
                <td key={column.id} style={{ padding: '12px' }}>
                  {String(row.getValue(column.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button
          onClick={() => table.firstPage()}
          disabled={!table.canPreviousPage}
          style={{ padding: '8px 12px' }}
        >
          First
        </button>
        <button
          onClick={() => table.previousPage()}
          disabled={!table.canPreviousPage}
          style={{ padding: '8px 12px' }}
        >
          Previous
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.pageCount}
        </span>
        <button
          onClick={() => table.nextPage()}
          disabled={!table.canNextPage}
          style={{ padding: '8px 12px' }}
        >
          Next
        </button>
        <button
          onClick={() => table.lastPage()}
          disabled={!table.canNextPage}
          style={{ padding: '8px 12px' }}
        >
          Last
        </button>
        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => table.setPageSize(Number(e.target.value))}
          style={{ padding: '8px', marginLeft: 'auto' }}
        >
          {[5, 10, 25].map((size) => (
            <option key={size} value={size}>
              Show {size}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function HeadlessTableWithTailwind() {
  const table = useTableInstance({
    data: sampleData,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
    },
  })

  return (
    <div className="font-sans">
      <h3 className="text-xl font-bold mb-4">Tailwind Styled (Headless)</h3>

      <div className="mb-4">
        <input
          value={table.getState().globalFilter}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          placeholder="Search..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="overflow-hidden border border-gray-200 rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {table.columns.map((column) => (
                <th
                  key={column.id}
                  onClick={() => table.toggleSorting(column.id)}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {table.getIsSorted(column.id) === 'asc' && <span>↑</span>}
                    {table.getIsSorted(column.id) === 'desc' && <span>↓</span>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {table.rows.map((row) => (
              <tr
                key={row.id}
                className={row.getIsSelected() ? 'bg-blue-50' : 'hover:bg-gray-50'}
              >
                {table.columns.map((column) => (
                  <td key={column.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {String(row.getValue(column.id))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.canPreviousPage}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Previous
          </button>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.canNextPage}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Next
          </button>
        </div>
        <span className="text-sm text-gray-700">
          Page {table.getState().pagination.pageIndex + 1} of {table.pageCount}
        </span>
      </div>
    </div>
  )
}

function HeadlessTableMinimal() {
  const table = useTableInstance({
    data: sampleData.slice(0, 3),
    columns,
  })

  return (
    <div>
      <h3>Minimal Headless Implementation</h3>
      <p>Just the essentials - sorting + display</p>

      <table style={{ width: '100%', marginTop: '16px' }}>
        <thead>
          <tr>
            {table.columns.map((col) => (
              <th
                key={col.id}
                onClick={() => table.toggleSorting(col.id)}
                style={{ padding: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                {col.header} {table.getIsSorted(col.id) && '•'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.id}>
              {table.columns.map((col) => (
                <td key={col.id} style={{ padding: '8px' }}>
                  {String(row.getValue(col.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const meta = {
  title: 'Headless/Examples',
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const BasicHeadless: Story = {
  render: () => <HeadlessTableBasic />,
  parameters: {
    docs: {
      source: {
        code: `function HeadlessTableBasic() {
  const table = useTableInstance({
    data: sampleData,
    columns,
  })

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <h3>Basic Headless Table</h3>

      <input
        value={table.getState().globalFilter}
        onChange={(e) => table.setGlobalFilter(e.target.value)}
        placeholder="Search products..."
        style={{
          width: '100%',
          padding: '10px',
          marginBottom: '16px',
          border: '1px solid #ddd',
          borderRadius: '4px',
        }}
      />

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5' }}>
            {table.columns.map((column) => (
              <th
                key={column.id}
                onClick={() => table.toggleSorting(column.id)}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '2px solid #ddd',
                }}
              >
                {column.header}
                {table.getIsSorted(column.id) === 'asc' && ' ↑'}
                {table.getIsSorted(column.id) === 'desc' && ' ↓'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr
              key={row.id}
              style={{
                borderBottom: '1px solid #eee',
                backgroundColor: row.getIsSelected() ? '#e3f2fd' : 'white',
              }}
            >
              {table.columns.map((column) => (
                <td key={column.id} style={{ padding: '12px' }}>
                  {String(row.getValue(column.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button onClick={() => table.firstPage()} disabled={!table.canPreviousPage}>
          First
        </button>
        <button onClick={() => table.previousPage()} disabled={!table.canPreviousPage}>
          Previous
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.pageCount}
        </span>
        <button onClick={() => table.nextPage()} disabled={!table.canNextPage}>
          Next
        </button>
        <button onClick={() => table.lastPage()} disabled={!table.canNextPage}>
          Last
        </button>
        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => table.setPageSize(Number(e.target.value))}
          style={{ marginLeft: 'auto' }}
        >
          {[5, 10, 25].map((size) => (
            <option key={size} value={size}>Show {size}</option>
          ))}
        </select>
      </div>
    </div>
  )
}`,
      },
    },
  },
}

export const TailwindStyled: Story = {
  render: () => <HeadlessTableWithTailwind />,
  parameters: {
    docs: {
      source: {
        code: `function TailwindStyledTable() {
  const table = useTableInstance({
    data: sampleData,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
    },
  })

  return (
    <div className="font-sans">
      <h3 className="text-xl font-bold mb-4">Tailwind Styled Table</h3>

      <div className="mb-4">
        <input
          value={table.getState().globalFilter}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          placeholder="Search..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="overflow-hidden border border-gray-200 rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {table.columns.map((column) => (
                <th
                  key={column.id}
                  onClick={() => table.toggleSorting(column.id)}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {table.getIsSorted(column.id) === 'asc' && <span>↑</span>}
                    {table.getIsSorted(column.id) === 'desc' && <span>↓</span>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {table.rows.map((row) => (
              <tr
                key={row.id}
                className={row.getIsSelected() ? 'bg-blue-50' : 'hover:bg-gray-50'}
              >
                {table.columns.map((column) => (
                  <td key={column.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {String(row.getValue(column.id))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.canPreviousPage}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Previous
          </button>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.canNextPage}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Next
          </button>
        </div>
        <span className="text-sm text-gray-700">
          Page {table.getState().pagination.pageIndex + 1} of {table.pageCount}
        </span>
      </div>
    </div>
  )
}`,
      },
    },
  },
}

export const MinimalImplementation: Story = {
  render: () => <HeadlessTableMinimal />,
  parameters: {
    docs: {
      source: {
        code: `function MinimalTable() {
  const table = useTableInstance({
    data: sampleData,
    columns,
  })

  return (
    <div>
      <h3>Minimal Headless Implementation</h3>
      <p>Just the essentials - sorting + display</p>

      <table style={{ width: '100%', marginTop: '16px' }}>
        <thead>
          <tr>
            {table.columns.map((col) => (
              <th
                key={col.id}
                onClick={() => table.toggleSorting(col.id)}
                style={{ padding: '8px', cursor: 'pointer', textAlign: 'left' }}
              >
                {col.header} {table.getIsSorted(col.id) && '•'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.id}>
              {table.columns.map((col) => (
                <td key={col.id} style={{ padding: '8px' }}>
                  {String(row.getValue(col.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}`,
      },
    },
  },
}
