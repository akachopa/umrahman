"use client";

import { cn } from "@/lib/cn";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { Input, Select } from "./input";
import { Modal } from "./modal";

export type Column<T> = {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  render?: (row: T, index: number) => React.ReactNode;
  exportValue?: (row: T) => string | number;
};

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchPlaceholder = "Cari…",
  filters,
  onDelete,
  viewHref,
  editHref,
  emptyTitle = "Belum ada data",
  emptyHint = "Mulai dengan menambahkan data pertama.",
  emptyActionHref,
  emptyActionLabel,
  extraActions,
}: {
  rows: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  filters?: { key: string; label: string; options: { value: string; label: string }[] }[];
  onDelete?: (id: string) => Promise<void> | void;
  viewHref?: (row: T) => string;
  editHref?: (row: T) => string;
  emptyTitle?: string;
  emptyHint?: string;
  emptyActionHref?: string;
  emptyActionLabel?: string;
  extraActions?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [filterState, setFilterState] = useState<Record<string, string>>({});
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const filtered = useMemo(() => {
    const query = q.toLowerCase().trim();
    return rows.filter((row) => {
      for (const [k, v] of Object.entries(filterState)) {
        if (v && String((row as Record<string, unknown>)[k] ?? "") !== v) return false;
      }
      if (!query) return true;
      return JSON.stringify(row).toLowerCase().includes(query);
    });
  }, [rows, q, filterState]);

  const total = filtered.length;
  const pageRows = filtered.slice(page * size, page * size + size);

  function exportCsv() {
    const headers = ["No", ...columns.map((c) => c.header), "ID"];
    const lines = filtered.map((row, i) => {
      const cells = columns.map((c) => {
        const val = c.exportValue
          ? c.exportValue(row)
          : String((row as Record<string, unknown>)[c.key] ?? "");
        return `"${String(val).replaceAll('"', '""')}"`;
      });
      return [i + 1, ...cells, row.id].join(",");
    });
    const blob = new Blob([[headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="max-w-xs"
          />
          {filters?.map((f) => (
            <Select
              key={f.key}
              value={filterState[f.key] ?? ""}
              onChange={(e) => {
                setFilterState((s) => ({ ...s, [f.key]: e.target.value }));
                setPage(0);
              }}
              className="w-auto min-w-36"
            >
              <option value="">{f.label}</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {extraActions}
          <Button variant="outline" size="sm" onClick={exportCsv}>
            Export
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3 font-medium">No</th>
                {columns.map((c) => (
                  <th
                    key={c.key}
                    className={cn(
                      "px-4 py-3 font-medium",
                      c.align === "right" && "text-right",
                      c.align === "center" && "text-center"
                    )}
                  >
                    {c.header}
                  </th>
                ))}
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, i) => (
                <tr key={row.id} className="border-b border-line/70 last:border-0 hover:bg-bg/80">
                  <td className="px-4 py-3 text-muted">{page * size + i + 1}</td>
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        "px-4 py-3",
                        c.align === "right" && "text-right",
                        c.align === "center" && "text-center"
                      )}
                    >
                      {c.render
                        ? c.render(row, page * size + i)
                        : String((row as Record<string, unknown>)[c.key] ?? "—")}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {viewHref ? (
                        <Link href={viewHref(row)} className="grid h-8 w-8 place-items-center rounded-[10px] hover:bg-line" title="Lihat">
                          <Eye className="h-4 w-4" />
                        </Link>
                      ) : null}
                      {editHref ? (
                        <Link href={editHref(row)} className="grid h-8 w-8 place-items-center rounded-[10px] hover:bg-line" title="Ubah">
                          <Pencil className="h-4 w-4" />
                        </Link>
                      ) : null}
                      {onDelete ? (
                        <button
                          className="grid h-8 w-8 place-items-center rounded-[10px] hover:bg-danger/10 text-danger"
                          title="Hapus"
                          onClick={() => setPendingDelete(row)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : (
                        <span className="grid h-8 w-8 place-items-center text-muted">
                          <MoreHorizontal className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pageRows.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            hint={emptyHint}
            actionHref={emptyActionHref}
            actionLabel={emptyActionLabel}
          />
        ) : (
          <div className="flex items-center justify-between px-4 py-3 text-xs text-muted">
            <span>
              Menampilkan {page * size + 1}–{Math.min((page + 1) * size, total)} dari {total}
            </span>
            <div className="flex items-center gap-2">
              <Select
                value={String(size)}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(0);
                }}
                className="h-8 w-20"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </Select>
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={(page + 1) * size >= total}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={!!pendingDelete}
        title="Hapus data?"
        onClose={() => setPendingDelete(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => {
                if (!pendingDelete || !onDelete) return;
                start(async () => {
                  await onDelete(pendingDelete.id);
                  setPendingDelete(null);
                  router.refresh();
                });
              }}
            >
              Hapus
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Tindakan ini tidak dapat dibatalkan. Data terkait mungkin ikut terhapus.
        </p>
      </Modal>
    </div>
  );
}
