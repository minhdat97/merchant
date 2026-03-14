import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface DataTableColumn<TData> {
  key: string
  header: ReactNode
  className?: string
  cell: (row: TData) => ReactNode
}

interface DataTableAdapterProps<TData> {
  columns: DataTableColumn<TData>[]
  rows: TData[]
  rowKey: (row: TData) => string
  currentPage: number
  pageSize?: number
  hasNextPage: boolean
  onPageChange: (page: number) => void
  emptyState?: ReactNode
}

export function DataTableAdapter<TData>({
  columns,
  rows,
  rowKey,
  currentPage,
  pageSize = 10,
  hasNextPage,
  onPageChange,
  emptyState,
}: DataTableAdapterProps<TData>) {
  const previousPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  const nextPage = () => {
    if (hasNextPage) {
      onPageChange(currentPage + 1)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map(column => (
                <TableHead key={column.key} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map(row => (
                <TableRow key={rowKey(row)}>
                  {columns.map(column => (
                    <TableCell key={column.key} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {emptyState ?? 'Không có dữ liệu'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Trang {currentPage}</p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={previousPage} disabled={currentPage === 1}>
            Trang trước
          </Button>
          <Button variant="outline" size="sm" onClick={nextPage} disabled={!hasNextPage || rows.length < pageSize}>
            Trang sau
          </Button>
        </div>
      </div>
    </div>
  )
}
