import type { Meta, StoryObj } from '@storybook/react'
import { DataTable } from '../src/components/DataTable'
import type { Column } from '../src/components/DataTable'

interface User {
  id: number
  name: string
  email: string
  age: number
  role: string
  status: 'active' | 'inactive'
  joinDate: string
}

const generateUsers = (count: number): User[] => {
  const roles = ['Admin', 'Developer', 'Designer', 'Manager', 'Analyst']
  const statuses: ('active' | 'inactive')[] = ['active', 'inactive']

  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    age: 20 + Math.floor(Math.random() * 40),
    role: roles[Math.floor(Math.random() * roles.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    joinDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)).toISOString().split('T')[0],
  }))
}

const sampleData: User[] = generateUsers(50)

const columns: Column<User>[] = [
  {
    id: 'id',
    accessorKey: 'id',
    header: 'ID',
    size: 60,
  },
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Name',
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Email',
    cell: ({ value }) => (
      <a href={`mailto:${value}`} style={{ color: '#2196f3', textDecoration: 'none' }}>
        {value}
      </a>
    ),
  },
  {
    id: 'age',
    accessorKey: 'age',
    header: 'Age',
    size: 80,
  },
  {
    id: 'role',
    accessorKey: 'role',
    header: 'Role',
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Status',
    cell: ({ value }) => (
      <span
        style={{
          display: 'inline-block',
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
  {
    id: 'joinDate',
    accessorKey: 'joinDate',
    header: 'Join Date',
  },
]

const meta = {
  title: 'DataTable/Advanced',
  component: DataTable<User>,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DataTable>

export default meta
type Story = StoryObj<typeof meta>

export const CompleteExample: Story = {
  args: {
    data: sampleData,
    columns,
  },
}

export const WithRowSelection: Story = {
  args: {
    data: sampleData,
    columns,
    enableRowSelection: true,
  },
}

export const WithoutToolbar: Story = {
  args: {
    data: sampleData,
    columns,
    showToolbar: false,
  },
}

export const WithoutPagination: Story = {
  args: {
    data: sampleData.slice(0, 10),
    columns,
    showPagination: false,
  },
}

export const WithoutSearch: Story = {
  args: {
    data: sampleData,
    columns,
    showSearch: false,
  },
}

export const CustomPageSizes: Story = {
  args: {
    data: sampleData,
    columns,
    pageSizeOptions: [5, 10, 20, 50],
  },
}

export const Loading: Story = {
  args: {
    data: sampleData,
    columns,
    loading: true,
  },
}

export const Empty: Story = {
  args: {
    data: [],
    columns,
    emptyMessage: 'No users found. Try adding some!',
  },
}

export const MinimalTable: Story = {
  args: {
    data: sampleData.slice(0, 5),
    columns: [
      {
        id: 'id',
        accessorKey: 'id',
        header: 'ID',
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
      },
    ],
    showToolbar: false,
    showPagination: false,
    enableRowSelection: false,
  },
}

export const LargeDataset: Story = {
  args: {
    data: generateUsers(1000),
    columns,
    pageSizeOptions: [10, 25, 50, 100, 200],
  },
}

export const CustomInitialState: Story = {
  args: {
    data: sampleData,
    columns,
    initialState: {
      pagination: {
        pageIndex: 2,
        pageSize: 5,
      },
      sorting: [
        {
          id: 'name',
          desc: false,
        },
      ],
    },
  },
}

export const WithCustomCells: Story = {
  args: {
    data: sampleData.slice(0, 10),
    columns: [
      {
        id: 'id',
        accessorKey: 'id',
        header: 'ID',
        cell: ({ value }) => (
          <span style={{ fontWeight: 'bold', color: '#666' }}>#{value}</span>
        ),
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        cell: ({ value, row }) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#2196f3',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '14px',
              }}
            >
              {value[0]}
            </div>
            <div>
              <div style={{ fontWeight: 500 }}>{value}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {row.original.role}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Contact',
        cell: ({ value, row }) => (
          <div>
            <div>{value}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              Age: {row.original.age}
            </div>
          </div>
        ),
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        cell: ({ value }) => (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: value === 'active' ? '#e8f5e9' : '#ffebee',
              color: value === 'active' ? '#2e7d32' : '#c62828',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'currentColor',
              }}
            />
            {value}
          </span>
        ),
      },
    ],
    showPagination: false,
  },
}
