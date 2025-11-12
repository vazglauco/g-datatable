# g-datatable

A modern, **headless** React datatable library built with TypeScript. Inspired by TanStack Table but easier to use.

## Features

✨ **Headless Architecture** - Full control over UI while keeping powerful logic
🎯 **TypeScript First** - Complete type safety with generics
📦 **Modular Design** - Import only what you need
⚡ **High Performance** - Optimized with memoization
🔍 **Advanced Filtering** - Column filters + global search with debouncing
📊 **Multi-Sort** - Sort by multiple columns
✅ **Row Selection** - Single/multi-select with Shift-click support
📄 **Pagination** - Client-side with configurable page sizes
👁️ **Column Visibility** - Show/hide columns dynamically
📤 **Export** - Built-in CSV/JSON export
♿ **Accessible** - WCAG 2.1 AA compliant with ARIA
🎨 **Customizable** - Styled components or build your own
📱 **Responsive** - Mobile-friendly out of the box

## Installation

```bash
npm install @yourorg/g-datatable
```

## Quick Start

### Using Styled Components (Easy)

```tsx
import { DataTable } from '@yourorg/g-datatable'
import type { Column } from '@yourorg/g-datatable'

interface User {
  id: number
  name: string
  email: string
  age: number
  status: 'active' | 'inactive'
}

const data: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', age: 30, status: 'active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25, status: 'active' },
]

const columns: Column<User>[] = [
  { id: 'id', accessorKey: 'id', header: 'ID' },
  { id: 'name', accessorKey: 'name', header: 'Name' },
  { id: 'email', accessorKey: 'email', header: 'Email' },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Status',
    cell: ({ value }) => (
      <span style={{ color: value === 'active' ? 'green' : 'red' }}>
        {value}
      </span>
    ),
  },
]

function App() {
  return <DataTable data={data} columns={columns} />
}
```

### Using Headless Hooks (Full Control)

```tsx
import { useTableInstance } from '@yourorg/g-datatable/core'

function CustomTable() {
  const table = useTableInstance({
    data,
    columns,
  })

  return (
    <div>
      {/* Search */}
      <input
        value={table.getState().globalFilter}
        onChange={(e) => table.setGlobalFilter(e.target.value)}
        placeholder="Search..."
      />

      {/* Table */}
      <table>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th
                key={column.id}
                onClick={() => table.toggleSorting(column.id)}
              >
                {column.header}
                {table.getIsSorted(column.id) === 'asc' ? ' ↑' : ' ↓'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.id}>
              {table.columns.map((column) => (
                <td key={column.id}>{row.getValue(column.id)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div>
        <button onClick={() => table.previousPage()} disabled={!table.canPreviousPage}>
          Previous
        </button>
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.pageCount}
        </span>
        <button onClick={() => table.nextPage()} disabled={!table.canNextPage}>
          Next
        </button>
      </div>
    </div>
  )
}
```

## API Reference

### DataTable Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `TData[]` | required | Array of data objects |
| `columns` | `Column<TData>[]` | required | Column definitions |
| `className` | `string` | `''` | Additional CSS class |
| `loading` | `boolean` | `false` | Show loading state |
| `emptyMessage` | `string` | `'No data available'` | Empty state message |
| `showToolbar` | `boolean` | `true` | Show toolbar with search/actions |
| `showSearch` | `boolean` | `true` | Show global search |
| `showPagination` | `boolean` | `true` | Show pagination controls |
| `showColumnVisibility` | `boolean` | `true` | Show column visibility toggle |
| `showExport` | `boolean` | `true` | Show export buttons |
| `enableRowSelection` | `boolean` | `true` | Enable row selection |
| `pageSizeOptions` | `number[]` | `[10, 25, 50, 100]` | Page size options |
| `initialState` | `Partial<TableState>` | - | Initial table state |

### Column Definition

```tsx
interface Column<TData> {
  id: string                    // Unique column ID
  accessorKey: keyof TData      // Key to access data
  header: string                // Header text
  cell?: (props) => ReactNode   // Custom cell renderer
  size?: number                 // Column width
  enableSorting?: boolean       // Enable sorting (default: true)
  enableFiltering?: boolean     // Enable filtering (default: true)
  enableHiding?: boolean        // Allow hiding (default: true)
}
```

### useTableInstance Hook

```tsx
const table = useTableInstance({
  data: TData[],
  columns: Column<TData>[],

  // Optional state control
  state?: Partial<TableState>,
  initialState?: Partial<TableState>,

  // Feature flags
  enableSorting?: boolean,
  enableMultiSort?: boolean,
  enableFiltering?: boolean,
  enableRowSelection?: boolean,

  // Callbacks
  onSortingChange?: (state) => void,
  onPaginationChange?: (state) => void,
  onRowSelectionChange?: (state) => void,
})
```

### Table Instance API

```tsx
// Data
table.rows              // Current page rows
table.data              // Current page data
table.columns           // Visible columns

// State
table.getState()        // Get current state

// Sorting
table.toggleSorting(columnId, desc?, multi?)
table.setSorting(state)
table.resetSorting()
table.getIsSorted(columnId) // false | 'asc' | 'desc'

// Pagination
table.setPageIndex(index)
table.setPageSize(size)
table.nextPage()
table.previousPage()
table.firstPage()
table.lastPage()
table.canNextPage
table.canPreviousPage
table.pageCount

// Filtering
table.setGlobalFilter(value)
table.setColumnFilter(columnId, value)
table.resetFilters()

// Row Selection
table.toggleRowSelected(rowId, value?)
table.toggleAllRowsSelected(value?)
table.getIsRowSelected(rowId)
table.getSelectedRowIds()
table.getSelectedRowCount()

// Export
table.exportToCSV(filename?)
table.exportToJSON(filename?)
table.copyToClipboard()
```

## Advanced Examples

### Custom Cell Rendering

```tsx
const columns: Column<User>[] = [
  {
    id: 'avatar',
    accessorKey: 'name',
    header: 'User',
    cell: ({ value, row }) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <img src={row.original.avatar} alt={value} style={{ width: 32, height: 32, borderRadius: '50%' }} />
        <div>
          <div>{value}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{row.original.email}</div>
        </div>
      </div>
    ),
  },
]
```

### Controlled State

```tsx
function ControlledTable() {
  const [sorting, setSorting] = useState([{ id: 'name', desc: false }])
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  return (
    <DataTable
      data={data}
      columns={columns}
      state={{ sorting, pagination }}
      onSortingChange={setSorting}
      onPaginationChange={setPagination}
    />
  )
}
```

### Server-Side Operations

```tsx
const table = useTableInstance({
  data,
  columns,
  manualPagination: true,
  manualSorting: true,
  manualFiltering: true,
  pageCount: totalPages, // From server
})

// Sync with server
useEffect(() => {
  const state = table.getState()
  fetchData({
    page: state.pagination.pageIndex,
    pageSize: state.pagination.pageSize,
    sort: state.sorting,
    filter: state.globalFilter,
  })
}, [table.getState()])
```

## Package Exports

```tsx
// Everything (components + core)
import { DataTable, useTableInstance } from '@yourorg/g-datatable'

// Headless only (smaller bundle)
import { useTableInstance, useSort, usePagination } from '@yourorg/g-datatable/core'

// Components only
import { DataTable, Pagination, SearchBar } from '@yourorg/g-datatable/components'
```

## Development

```bash
# Install dependencies
npm install

# Start Storybook
npm run dev

# Run tests
npm test

# Build library
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

## Architecture

```
src/
├── core/              # Headless logic (framework-agnostic)
│   ├── hooks/        # useTableInstance, useSort, usePagination, etc.
│   ├── utils/        # sorting, filtering, export utilities
│   └── types/        # TypeScript definitions
├── components/       # Optional styled React components
│   ├── DataTable/
│   ├── Pagination/
│   ├── SearchBar/
│   └── TableToolbar/
└── index.ts          # Main exports
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Contributing

Contributions are welcome! Please read our contributing guidelines first.

## Credits

Inspired by [TanStack Table](https://tanstack.com/table), [AG Grid](https://www.ag-grid.com/), and [Material React Table](https://www.material-react-table.com/).
