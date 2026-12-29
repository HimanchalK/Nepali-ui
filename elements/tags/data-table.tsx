import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliDataTable, type NepaliColumn } from "@/registry/nepali/ui/nepali-data-table"

import { isObject, list, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

type Row = Record<string, unknown>

const TYPES = ["text", "date", "ago", "amount", "number"] as const

/** A format with a letter that means nothing would throw. */
function dateFormat(value: unknown) {
  try {
    return formatBSDate(new Date(), String(value)) ? String(value) : undefined
  } catch {
    return undefined
  }
}

const columnsOf = (data: unknown): NepaliColumn<Row>[] =>
  list(data, "columns").map((column) => ({
    key: text(column.key) ?? "",
    header: text(column.header) ?? "",
    type: TYPES.find((type) => type === column.type),
    total: Boolean(column.total),
    sortable: column.sortable !== false,
    dateFormat: column.dateFormat ? dateFormat(column.dateFormat) : undefined,
  }))

/** Only the columns that show, and only what can be written as text. */
const rowsOf = (data: unknown, columns: NepaliColumn<Row>[]) =>
  list(data, "rows").map((row, i) => ({
    id: text(row.id) ?? `row-${i}`,
    cells: Object.fromEntries(
      columns.map(({ key }) => {
        const value = Object.hasOwn(row, key) ? row[key] : undefined
        if (typeof value === "boolean") return [key, String(value)]
        // Only a date among objects can be written.
        return [key, isObject(value) && !(value instanceof Date) ? undefined : value]
      })
    ),
  }))

define(
  "nui-data-table",
  shown({
    data: ["columns", "rows"],
    attributes: ["caption", "search", "page-size"],
    view: ({ data, get, has, locale }) => {
      const columns = columnsOf(data.columns)
      if (!columns.length) return null
      return (
        <NepaliDataTable<{ id: string; cells: Row }>
          columns={columns.map((column) => ({ ...column, value: (row) => row.cells[column.key] }))}
          rows={rowsOf(data.rows, columns)}
          caption={get("caption")}
          search={has("search")}
          pageSize={Math.floor(Number(get("page-size"))) || undefined}
          locale={locale}
        />
      )
    },
  })
)
