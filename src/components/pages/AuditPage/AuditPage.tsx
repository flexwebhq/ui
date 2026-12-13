import { FileClock, History } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Icon } from "@/components/atoms";
import { Alert, AuditEntry, Dialog, FilterBar } from "@/components/molecules";
import { DataTable, type DataTableColumn } from "@/components/organisms/DataTable/DataTable";
import { useCopy, useLocale } from "@/docs/locale";
import type { AuditCategory, AuditEntry as AuditItem, SiteUser } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { ACCESS_COPY, AUDIT_TONE, DataState, formatDate } from "../access/shared";
import { all, useApi } from "../access/useApi";

export type AuditPageProps = {
  /** Opens the detail of an entry on load (a story state). */
  defaultEntryId?: string;
};

const COPY = {
  es: {
    title: "Auditoría", description: "Quién cambió qué y cuándo en el sitio.",
    retentionTitle: "Retención", retention: "Permisos y soporte se guardan 2 años; acciones, 1 año; denegaciones y conversaciones, 90 días. Cada persona ve sus propias entradas.",
    filters: "Filtrar la auditoría", search: "Buscar", placeholder: "Qué pasó", category: "Categoría", actor: "Quién", any: "Todas", anyone: "Cualquiera", clear: "Limpiar filtros",
    summary: (shown: number, total: number) => `${shown} de ${total} entradas`, table: "Entradas de auditoría", when: "Cuándo", what: "Qué pasó",
    categories: { acl: "Permisos", support: "Soporte", action: "Acción", denial: "Denegación" } as Record<AuditCategory, string>,
    open: (summary: string) => `Ver detalle: ${summary}`, detail: "Detalle", entry: "Entrada de auditoría", reason: "Motivo", changes: "Cambios", code: "Código",
    loading: "Cargando la auditoría", error: "No se pudo cargar la auditoría", emptyTitle: "Sin entradas todavía", emptyBody: "Aquí aparecerán los cambios de permisos, las sesiones de soporte y las denegaciones.", noResults: "Ninguna entrada coincide con los filtros",
  },
  en: {
    title: "Audit", description: "Who changed what and when on the site.",
    retentionTitle: "Retention", retention: "Permissions and support are kept 2 years; actions, 1 year; denials and conversations, 90 days. Each person sees their own entries.",
    filters: "Filter the audit", search: "Search", placeholder: "What happened", category: "Category", actor: "Who", any: "All", anyone: "Anyone", clear: "Clear filters",
    summary: (shown: number, total: number) => `${shown} of ${total} entries`, table: "Audit entries", when: "When", what: "What happened",
    categories: { acl: "Permissions", support: "Support", action: "Action", denial: "Denial" } as Record<AuditCategory, string>,
    open: (summary: string) => `View details: ${summary}`, detail: "Details", entry: "Audit entry", reason: "Reason", changes: "Changes", code: "Code",
    loading: "Loading the audit", error: "Could not load the audit", emptyTitle: "No entries yet", emptyBody: "Permission changes, support sessions and denials will appear here.", noResults: "No entry matches the filters",
  },
};

/** F3 Audit: filterable table of who changed what, entry detail and the retention note. */
export function AuditPage({ defaultEntryId }: AuditPageProps) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const state = all<[AuditItem[], SiteUser[]]>(useApi<AuditItem[]>("/api/v1/audit"), useApi<SiteUser[]>("/api/v1/users"));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [actor, setActor] = useState("");
  const [openId, setOpenId] = useState(defaultEntryId);
  return (
    <AccessFrame section="audit" title={text.title} description={text.description}>
      {() => (
        <>
          <Alert tone="info" title={text.retentionTitle}>{text.retention}</Alert>
          <DataState
            state={state}
            loading={text.loading}
            error={{ title: text.error, body: common.errorBody }}
            isEmpty={([entries]) => entries.length === 0}
            empty={{ icon: History, title: text.emptyTitle, description: text.emptyBody }}
          >
            {([entries, users]) => {
              const name = (id: string) => users.find((user) => user.id === id)?.name ?? id;
              const shown = entries.filter(
                (entry) =>
                  (!query || entry.summary[locale].toLowerCase().includes(query.toLowerCase())) && (!category || entry.category === category) && (!actor || entry.actor === actor),
              );
              const columns: DataTableColumn<AuditItem>[] = [
                { id: "when", header: text.when, sortValue: (entry) => entry.at, cell: (entry) => <time dateTime={entry.at} className="whitespace-nowrap">{formatDate(entry.at, locale, true)}</time> },
                { id: "actor", header: text.actor, sortValue: (entry) => name(entry.actor), cell: (entry) => name(entry.actor) },
                { id: "what", header: text.what, cell: (entry) => entry.summary[locale] },
                { id: "category", header: text.category, sortValue: (entry) => entry.category, cell: (entry) => <Badge tone={AUDIT_TONE[entry.category]}>{text.categories[entry.category]}</Badge> },
              ];
              const open = entries.find((entry) => entry.id === openId);
              const actors = [...new Set(entries.map((entry) => entry.actor))];
              return (
                <>
                  <FilterBar
                    label={text.filters}
                    search={{ label: text.search, placeholder: text.placeholder, value: query, onChange: setQuery }}
                    filters={[
                      { id: "category", label: text.category, value: category, onChange: setCategory, options: [{ value: "", label: text.any }, ...(Object.keys(text.categories) as AuditCategory[]).map((key) => ({ value: key, label: text.categories[key] }))] },
                      { id: "actor", label: text.actor, value: actor, onChange: setActor, options: [{ value: "", label: text.anyone }, ...actors.map((id) => ({ value: id, label: name(id) }))] },
                    ]}
                    onClear={() => {
                      setQuery("");
                      setCategory("");
                      setActor("");
                    }}
                    clearLabel={text.clear}
                    summary={text.summary(shown.length, entries.length)}
                  />
                  <DataTable
                    label={text.table}
                    columns={columns}
                    rows={shown}
                    rowId={(entry) => entry.id}
                    rowLabel={(entry) => entry.summary[locale]}
                    copy={common.table}
                    defaultSort={{ columnId: "when", direction: "desc" }}
                    stickyFirstColumn
                    rowActions={(entry) => (
                      <Button size="sm" variant="ghost" aria-label={text.open(entry.summary[locale])} onClick={() => setOpenId(entry.id)}>
                        <Icon icon={FileClock} />
                        {text.detail}
                      </Button>
                    )}
                    empty={<Alert tone="info" title={text.noResults} />}
                  />
                  <Dialog open={Boolean(open)} side="end" onClose={() => setOpenId(undefined)} title={text.entry} closeLabel={common.close}>
                    {open && (
                      <>
                        <ol>
                          <AuditEntry
                            actor={name(open.actor)}
                            summary={open.summary[locale]}
                            at={formatDate(open.at, locale, true)}
                            dateTime={open.at}
                            category={{ label: text.categories[open.category], tone: AUDIT_TONE[open.category] }}
                            reason={open.reason && { label: text.reason, text: open.reason[locale] }}
                            changes={open.changes?.map((change) => ({ ...change, field: change.field[locale] }))}
                            changesLabel={text.changes}
                          />
                        </ol>
                        <p className="text-xs text-ink-2">{`${text.code}: `}<code>{open.action}</code></p>
                      </>
                    )}
                  </Dialog>
                </>
              );
            }}
          </DataState>
        </>
      )}
    </AccessFrame>
  );
}
