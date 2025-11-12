import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { useTableInstance } from '../src/core/hooks'
import type { Column } from '../src/core/types'

interface Product {
  id: number
  name: string
  category: string
  price: number
  rating: number
  inStock: boolean
  tags: string[]
}

const products: Product[] = [
  { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 1299, rating: 4.5, inStock: true, tags: ['popular', 'new'] },
  { id: 2, name: 'Wireless Mouse', category: 'Electronics', price: 29, rating: 4.2, inStock: true, tags: ['bestseller'] },
  { id: 3, name: 'Office Chair', category: 'Furniture', price: 249, rating: 4.7, inStock: false, tags: ['popular'] },
  { id: 4, name: 'Standing Desk', category: 'Furniture', price: 399, rating: 4.6, inStock: true, tags: ['new', 'popular'] },
  { id: 5, name: 'Notebook', category: 'Office', price: 5, rating: 4.1, inStock: true, tags: ['bestseller'] },
  { id: 6, name: 'Pen Set', category: 'Office', price: 15, rating: 4.0, inStock: true, tags: [] },
  { id: 7, name: 'Monitor 27"', category: 'Electronics', price: 349, rating: 4.8, inStock: true, tags: ['popular', 'bestseller'] },
  { id: 8, name: 'Keyboard', category: 'Electronics', price: 89, rating: 4.3, inStock: false, tags: [] },
]

const columns: Column<Product>[] = [
  { id: 'id', accessorKey: 'id', header: 'ID' },
  { id: 'name', accessorKey: 'name', header: 'Product' },
  { id: 'category', accessorKey: 'category', header: 'Category' },
  {
    id: 'price',
    accessorKey: 'price',
    header: 'Price',
    cell: ({ value }) => `$${value}`,
  },
  {
    id: 'rating',
    accessorKey: 'rating',
    header: 'Rating',
    cell: ({ value }) => `⭐ ${value}`,
  },
  {
    id: 'inStock',
    accessorKey: 'inStock',
    header: 'Stock',
    cell: ({ value }) => (
      <span style={{ color: value ? '#2e7d32' : '#d32f2f' }}>
        {value ? '✓ In Stock' : '✗ Out of Stock'}
      </span>
    ),
  },
  {
    id: 'tags',
    accessorKey: 'tags',
    header: 'Tags',
    cell: ({ value }) => (
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        {value.map((tag: string) => (
          <span
            key={tag}
            style={{
              padding: '2px 6px',
              backgroundColor: '#e3f2fd',
              borderRadius: '4px',
              fontSize: '11px',
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    ),
  },
]

function CustomFilterFunctionsExample() {
  const table = useTableInstance({
    data: products,
    columns,
    filterFns: {
      price: (row, columnId, filterValue) => {
        const { min, max } = filterValue
        const price = row[columnId] as number
        if (min && price < min) return false
        if (max && price > max) return false
        return true
      },
      rating: (row, columnId, filterValue) => {
        return (row[columnId] as number) >= filterValue
      },
      tags: (row, columnId, filterValue: string) => {
        const tags = row[columnId] as string[]
        return tags.includes(filterValue)
      },
    },
  })

  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [minRating, setMinRating] = useState('')
  const [selectedTag, setSelectedTag] = useState('')

  const allTags = Array.from(new Set(products.flatMap(p => p.tags)))

  return (
    <div>
      <h3>Custom Filter Functions</h3>
      <p>Using custom filterFns for complex filtering logic</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Price Range
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="number"
                value={priceRange.min}
                onChange={(e) => {
                  const newMin = e.target.value
                  setPriceRange(prev => ({ ...prev, min: newMin }))
                  table.setColumnFilter('price', {
                    min: newMin ? Number(newMin) : undefined,
                    max: priceRange.max ? Number(priceRange.max) : undefined,
                  })
                }}
                placeholder="Min"
                style={{ padding: '8px', width: '100px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <span>to</span>
              <input
                type="number"
                value={priceRange.max}
                onChange={(e) => {
                  const newMax = e.target.value
                  setPriceRange(prev => ({ ...prev, max: newMax }))
                  table.setColumnFilter('price', {
                    min: priceRange.min ? Number(priceRange.min) : undefined,
                    max: newMax ? Number(newMax) : undefined,
                  })
                }}
                placeholder="Max"
                style={{ padding: '8px', width: '100px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Min Rating
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value)
                table.setColumnFilter('rating', e.target.value ? Number(e.target.value) : undefined)
              }}
              placeholder="e.g. 4.0"
              style={{ padding: '8px', width: '100px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Filter by Tag
            </label>
            <select
              value={selectedTag}
              onChange={(e) => {
                setSelectedTag(e.target.value)
                table.setColumnFilter('tags', e.target.value || undefined)
              }}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: 600 }}>
              Availability
            </label>
            <select
              onChange={(e) => {
                const value = e.target.value
                table.setColumnFilter('inStock', value === '' ? undefined : value === 'true')
              }}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="">All</option>
              <option value="true">In Stock</option>
              <option value="false">Out of Stock</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => {
            table.resetFilters()
            setPriceRange({ min: '', max: '' })
            setMinRating('')
            setSelectedTag('')
          }}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderRadius: '4px',
            backgroundColor: '#f44336',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 600,
            alignSelf: 'flex-start',
          }}
        >
          Clear All
        </button>
      </div>

      <div style={{
        padding: '12px',
        backgroundColor: '#fff3e0',
        border: '1px solid #ffb74d',
        borderRadius: '4px',
        marginBottom: '16px',
        fontSize: '14px',
      }}>
        <strong>{table.rows.length}</strong> products found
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

const meta = {
  title: 'Features/Advanced Filtering',
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const CustomFilterFunctions: Story = {
  render: () => <CustomFilterFunctionsExample />,
}
