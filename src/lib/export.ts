"use client";

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | null | undefined;
}

/**
 * Escapes a single CSV cell. Values starting with spreadsheet formula characters
 * are prefixed with a single quote so exported data cannot execute formulas.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = String(value).replace(/\r\n/g, "\n");
  if (/^[=+\-@\t]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildCsv<T>(columns: CsvColumn<T>[], rows: T[]): string {
  const header = columns.map((col) => escapeCsvCell(col.header)).join(",");
  const body = rows.map((row) =>
    columns.map((col) => escapeCsvCell(col.value(row))).join(",")
  );
  return [header, ...body].join("\r\n");
}

/** Triggers a browser download of the provided rows as a UTF-8 CSV file. */
export function downloadCsv<T>(
  filename: string,
  columns: CsvColumn<T>[],
  rows: T[],
  options: { includeBom?: boolean } = {}
): void {
  if (typeof window === "undefined") return;
  const csv = buildCsv(columns, rows);
  const content = options.includeBom === false ? csv : `\uFEFF${csv}`;
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Builds a safe, dated filename such as `hemorelay-users-2026-12-20.csv`. */
export function datedCsvFilename(prefix: string, date = new Date()): string {
  const stamp = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(date);
  return `${prefix}-${stamp}.csv`;
}
