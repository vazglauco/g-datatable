# g-datatable

A modern, lightweight React datatable component library built with TypeScript.

## Installation

```bash
npm install @yourorg/g-datatable
```

## Usage

```tsx
import { DataTable } from '@yourorg/g-datatable'
import type { Column } from '@yourorg/g-datatable'

interface User {
  id: number
  name: string
  email: string
  age: number
}

const data: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
]

const columns: Column<User>[] = [
  { key: 'id', header: 'ID', width: '60px', sortable: true },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'email', header: 'Email', sortable: true },
  { key: 'age', header: 'Age', width: '80px', sortable: true },
]

function App() {
  return <DataTable data={data} columns={columns} />
}
```

## Features

- 🚀 Lightweight and performant
- 📦 TypeScript support
- 🎨 Customizable styling
- 🔄 Sortable columns
- 🎯 Row click handlers
- 🎨 Custom cell renderers
- ⚡ Zero dependencies (except React)

## API

### DataTable Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `T[]` | required | Array of data objects to display |
| `columns` | `Column<T>[]` | required | Column configuration |
| `className` | `string` | `''` | Additional CSS class name |
| `onRowClick` | `(row: T) => void` | - | Callback when row is clicked |
| `loading` | `boolean` | `false` | Show loading state |
| `emptyMessage` | `string` | `'No data available'` | Message when data is empty |

### Column Props

| Prop | Type | Description |
|------|------|-------------|
| `key` | `keyof T \| string` | Key to access data in row |
| `header` | `string` | Column header text |
| `width` | `number \| string` | Column width |
| `sortable` | `boolean` | Enable sorting for column |
| `render` | `(value: any, row: T) => React.ReactNode` | Custom cell renderer |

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

# Run linter
npm run lint
```

## License

MIT
