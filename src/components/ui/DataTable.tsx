'use client';

import React from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  emptyState?: React.ReactNode;
  footer?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyState,
  footer
}: DataTableProps<T>): React.JSX.Element {
  if (data.length === 0 && emptyState) {
    return (
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-1 items-center justify-center p-6">
          {emptyState}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-border bg-canvas px-4 py-2.5">
            {footer}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex-1 min-h-0 overflow-auto">
        <table className="min-w-full divide-y divide-border text-left">
          <thead className="sticky top-0 z-10 bg-canvas shadow-[inset_0_-1px_0_0_#E2E8F0]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-secondary ${col.className ?? ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            {data.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-canvas/60">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-sm text-ink ${col.className ?? ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-border bg-canvas px-4 py-2.5">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
