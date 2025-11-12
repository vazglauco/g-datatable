import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { DataTable } from '../src/components/DataTable'
import { useTableInstance } from '../src/core/hooks'
import type { Column } from '../src/components/DataTable'
import type { Column as CoreColumn } from '../src/core/types'

interface Employee {
  id: number
  name: string
  department: string
  salary: number
  age: number
  status: 'active' | 'inactive'
  joinDate: string
}

const sampleData: Employee[] = [
  { id: 1, name: 'Alice Johnson', department: 'Engineering', salary: 95000, age: 32, status: 'active', joinDate: '2020-03-15' },
  { id: 2, name: 'Bob Smith', department: 'Marketing', salary: 65000, age: 28, status: 'active', joinDate: '2021-06-20' },
  { id: 3, name: 'Carol White', department: 'Engineering', salary: 105000, age: 35, status: 'active', joinDate: '2019-01-10' },
  { id: 4, name: 'David Brown', department: 'Sales', salary: 75000, age: 30, status: 'inactive', joinDate: '2020-08-05' },
  { id: 5, name: 'Eve Davis', department: 'HR', salary: 70000, age: 29, status: 'active', joinDate: '2021-02-14' },
  { id: 6, name: 'Frank Miller', department: 'Engineering', salary: 115000, age: 38, status: 'active', joinDate: '2018-05-22' },
  { id: 7, name: 'Grace Lee', department: 'Marketing', salary: 68000, age: 26, status: 'active', joinDate: '2022-01-08' },
  { id: 8, name: 'Henry Wilson', department: 'Sales', salary: 72000, age: 31, status: 'inactive', joinDate: '2020-11-30' },
  { id: 9, name: 'Ivy Chen', department: 'Engineering', salary: 98000, age: 33, status: 'active', joinDate: '2019-09-12' },
  { id: 10, name: 'Jack Taylor', department: 'HR', salary: 65000, age: 27, status: 'active', joinDate: '2021-07-19' },
]

const columns: Column<Employee>[] = [
  { id: 'id', accessorKey: 'id', header: 'ID', size: 60 },
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'department', accessorKey: 'department', header: 'Department' },
  {
    id: 'salary',
    accessorKey: 'salary',
    header: 'Salary',
    cell: ({ value }) => `$${value.toLocaleString()}`,
  },
  { id: 'age', accessorKey: 'age', header: 'Age', size: 80 },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Status',
    cell: ({ value }) => (
      <span
        style={{
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: 600,
          backgroundColor: value === 'active' ? '#e8f5e9' : '#ffebee',
          color: value === 'active' ? '#2e7d32' : '#c62828',
        }}
      >
        {value}
      </span>
    ),
  },
  { id: 'joinDate', accessorKey: 'joinDate', header: 'Join Date' },
]

function GlobalSearchExample() {
  return (
    <div>
      <h3>Global Search (Built-in)</h3>
      <p>Try searching for: "Engineering", "Alice", "95000", "active"</p>
      <DataTable data={sampleData} columns={columns} />
    </div>
  )
}

function ColumnFilterExample() {
  const coreColumns: CoreColumn<Employee>[] = columns.map(col => ({
    id: col.id,
    accessorKey: col.accessorKey,
    header: col.header,
    cell: col.cell,
    size: col.size,
  }))

  const table = useTableInstance({
    data: sampleData,
    columns: coreColumns,
    filterFns: {
      department: (row, columnId, filterValue) => {
        return row[columnId] === filterValue
      },
      status: (row, columnId, filterValue) => {
        return row[columnId] === filterValue
      },
      salary: (row, columnId, filterValue) => {
        return Number(row[columnId]) >= filterValue
      },
    },
  })

  const departments = Array.from(new Set(sampleData.map(e => e.department)))
  const statuses: ('active' | 'inactive')[] = ['active', 'inactive']

  return (
    <div>
      <h3>Column Filters (Headless)</h3>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
            Department
          </label>
          <select
            value={table.getState().columnFilters.find(f => f.id === 'department')?.value || ''}
            onChange={(e) => table.setColumnFilter('department', e.target.value || undefined)}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
            Status
          </label>
          <select
            value={table.getState().columnFilters.find(f => f.id === 'status')?.value || ''}
            onChange={(e) => table.setColumnFilter('status', e.target.value || undefined)}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          >
            <option value="">All Statuses</option>
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
            Min Salary
          </label>
          <input
            type="number"
            placeholder="e.g. 70000"
            onChange={(e) => {
              const value = e.target.value ? Number(e.target.value) : undefined
              table.setColumnFilter('salary', value)
            }}
            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '150px' }}
          />
        </div>

        <button
          onClick={() => table.resetFilters()}
          style={{
            alignSelf: 'flex-end',
            padding: '8px 16px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            backgroundColor: '#f5f5f5',
            cursor: 'pointer',
          }}
        >
          Clear Filters
        </button>
      </div>

      <div style={{ marginBottom: '8px', fontSize: '14px', color: '#666' }}>
        Showing {table.rows.length} of {sampleData.length} employees
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e0e0e0' }}>
        <thead style={{ backgroundColor: '#f5f5f5' }}>
          <tr>
            {table.columns.map(column => (
              <th
                key={column.id}
                onClick={() => table.toggleSorting(column.id)}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderBottom: '2px solid #e0e0e0',
                }}
              >
                {typeof column.header === 'string' ? column.header : 'Column'}
                {table.getIsSorted(column.id) === 'asc' && ' ↑'}
                {table.getIsSorted(column.id) === 'desc' && ' ↓'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(row => (
            <tr key={row.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
              {table.columns.map(column => (
                <td key={column.id} style={{ padding: '12px' }}>
                  {column.cell
                    ? column.cell({ row, column, value: row.getValue(column.id), table })
                    : String(row.getValue(column.id))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CombinedFiltersExample() {
  const coreColumns: CoreColumn<Employee>[] = columns.map(col => ({
    id: col.id,
    accessorKey: col.accessorKey,
    header: col.header,
    cell: col.cell,
    size: col.size,
  }))

  const table = useTableInstance({
    data: sampleData,
    columns: coreColumns,
  })

  const [nameFilter, setNameFilter] = useState('')
  const [minAge, setMinAge] = useState('')
  const [maxAge, setMaxAge] = useState('')

  return (
    <div>
      <h3>Combined Filters (Global + Column)</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
            Global Search
          </label>
          <input
            value={table.getState().globalFilter}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            placeholder="Search across all columns..."
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Name Contains
            </label>
            <input
              value={nameFilter}
              onChange={(e) => {
                setNameFilter(e.target.value)
                table.setColumnFilter('name', e.target.value || undefined)
              }}
              placeholder="e.g. John"
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '150px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Age Range
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="number"
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                placeholder="Min"
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '80px' }}
              />
              <span>to</span>
              <input
                type="number"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                placeholder="Max"
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '80px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Department
            </label>
            <select
              onChange={(e) => table.setColumnFilter('department', e.target.value || undefined)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="">All</option>
              <option value="Engineering">Engineering</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="HR">HR</option>
            </select>
          </div>
        </div>

        <div>
          <button
            onClick={() => {
              table.resetFilters()
              setNameFilter('')
              setMinAge('')
              setMaxAge('')
            }}
            style={{
              padding: '8px 16px',
              border: '1px solid #d32f2f',
              borderRadius: '4px',
              backgroundColor: '#ffebee',
              color: '#d32f2f',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Clear All Filters
          </button>
        </div>
      </div>

      <div style={{
        padding: '12px',
        backgroundColor: '#e3f2fd',
        borderRadius: '4px',
        marginBottom: '16px',
        fontSize: '14px',
      }}>
        <strong>Results:</strong> {table.rows.length} employees found
        {table.getState().columnFilters.length > 0 && (
          <span> (filtered by {table.getState().columnFilters.length} column{table.getState().columnFilters.length > 1 ? 's' : ''})</span>
        )}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e0e0e0' }}>
        <thead style={{ backgroundColor: '#f5f5f5' }}>
          <tr>
            {table.columns.map(column => (
              <th
                key={column.id}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  borderBottom: '2px solid #e0e0e0',
                }}
              >
                {typeof column.header === 'string' ? column.header : 'Column'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.length > 0 ? (
            table.rows.map(row => (
              <tr key={row.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                {table.columns.map(column => (
                  <td key={column.id} style={{ padding: '12px' }}>
                    {column.cell
                      ? column.cell({ row, column, value: row.getValue(column.id), table })
                      : String(row.getValue(column.id))}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={table.columns.length} style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                No employees match your filters
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

const meta = {
  title: 'Features/Filtering',
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const GlobalSearch: Story = {
  render: () => <GlobalSearchExample />,
}

export const ColumnFilters: Story = {
  render: () => <ColumnFilterExample />,
}

export const CombinedFilters: Story = {
  render: () => <CombinedFiltersExample />,
}
