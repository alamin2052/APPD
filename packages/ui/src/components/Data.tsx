'use client';

import { useId, useRef, type ReactNode } from 'react';
import { cx } from '../lib/cx';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<T> {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  caption?: string;
  empty?: ReactNode;
  sort?: { key: string; direction: 'asc' | 'desc' };
  onSort?: (key: string) => void;
}

export function DataTable<T>({ columns, rows, rowKey, caption, empty, sort, onSort }: DataTableProps<T>) {
  return (
    // Scrollable on narrow screens, so the wrapper is a focusable region
    // (WCAG 2.2: keyboard users must be able to scroll it).
    <div className="nc-table-wrap" role="region" aria-label={caption ?? 'Table'} tabIndex={0}>
      <table className="nc-table">
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={column.align === 'right' ? 'nc-table__num' : undefined}
                  aria-sort={active ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {column.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.key)}
                      style={{
                        background: 'none',
                        border: 0,
                        color: 'inherit',
                        font: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {column.header}
                      <span aria-hidden="true"> {active ? (sort?.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="nc-table__empty" colSpan={columns.length}>
                {empty ?? 'No records yet.'}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} className={column.align === 'right' ? 'nc-table__num' : undefined}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  total,
  pageSize,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  total: number;
  pageSize: number;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1,
  );
  return (
    <nav className="nc-pagination" aria-label="Pagination">
      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
        Showing {from}–{to} of {total}
      </span>
      <div className="nc-pagination__pages">
        <button
          type="button"
          className="nc-page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          ‹
        </button>
        {pages.map((number, index) => {
          const previous = pages[index - 1];
          const gap = previous !== undefined && number - previous > 1;
          return (
            <span key={number} style={{ display: 'contents' }}>
              {gap ? <span aria-hidden="true" style={{ padding: '0 4px' }}>…</span> : null}
              <button
                type="button"
                className="nc-page-btn"
                aria-current={number === page ? 'page' : undefined}
                onClick={() => onPageChange(number)}
              >
                {number}
              </button>
            </span>
          );
        })}
        <button
          type="button"
          className="nc-page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </nav>
  );
}

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  badge?: number;
}

/** Real tab semantics (the sample used aria-selected on filter buttons). */
export function Tabs({
  items,
  value,
  onChange,
  label,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === value));
  const active = items[activeIndex];

  const move = (index: number) => {
    const next = items[(index + items.length) % items.length];
    if (!next) return;
    onChange(next.id);
    refs.current[(index + items.length) % items.length]?.focus();
  };

  return (
    <div>
      <div className="nc-tabs" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={item.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${item.id}`}
            className="nc-tab"
            aria-selected={item.id === value}
            aria-controls={`${base}-panel-${item.id}`}
            tabIndex={item.id === value ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') {
                event.preventDefault();
                move(index + 1);
              }
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                move(index - 1);
              }
              if (event.key === 'Home') {
                event.preventDefault();
                move(0);
              }
              if (event.key === 'End') {
                event.preventDefault();
                move(items.length - 1);
              }
            }}
          >
            {item.label}
            {typeof item.badge === 'number' ? (
              <span className="nc-badge" style={{ marginLeft: 6 }}>
                {item.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {active ? (
        <div
          role="tabpanel"
          id={`${base}-panel-${active.id}`}
          aria-labelledby={`${base}-tab-${active.id}`}
          tabIndex={0}
          style={{ paddingTop: 16 }}
        >
          {active.content}
        </div>
      ) : null}
    </div>
  );
}

export function Steps({
  steps,
  current,
  label = 'Progress',
}: {
  steps: string[];
  current: number;
  label?: string;
}) {
  return (
    <ol className="nc-steps" aria-label={label}>
      {steps.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo';
        return (
          <li
            key={step}
            className="nc-steps__item"
            data-state={state}
            aria-current={index === current ? 'step' : undefined}
          >
            <span className="nc-steps__bar" aria-hidden="true" />
            <span className="nc-steps__label">
              {index + 1}. {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function Accordion({ items }: { items: Array<{ question: string; answer: ReactNode }> }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.question} className="nc-accordion">
          <summary>{item.question}</summary>
          <div className="nc-accordion__body">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="nc-breadcrumb">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.href ? (
              <a href={item.href} style={{ color: 'inherit' }}>
                {item.label}
              </a>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Section({
  title,
  description,
  children,
  id,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} style={{ display: 'grid', gap: 'var(--space-stack)', marginBlock: 40 }}>
      <header style={{ display: 'grid', gap: 6 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: 0 }}>{title}</h2>
        {description ? (
          <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '0.92rem' }}>{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

export function Inline({ children, gap = 10 }: { children: ReactNode; gap?: number }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center' }} className={cx('row')}>
      {children}
    </div>
  );
}
