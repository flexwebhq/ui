import { FolderPlus, Layers, Pencil } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Icon, Input, Select, Text } from "@/components/atoms";
import { Alert, Dialog, FormField, MultiSelect } from "@/components/molecules";
import { DataTable, type DataTableColumn } from "@/components/organisms/DataTable/DataTable";
import { useCopy, useLocale } from "@/docs/locale";
import type { QuotivaClient, RecordGroup, Resource } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { ACCESS_COPY, DataState } from "../access/shared";
import { all, useApi, useSend } from "../access/useApi";

export type RecordGroupsPageProps = {
  /** Opens the create dialog on load with a name (a story state). */
  defaultCreate?: { name: string; members?: string[] };
};

const COPY = {
  es: {
    title: "Grupos de registros", description: "Conjuntos de registros de un recurso que usas como alcance en los roles, por ejemplo «Grupo: Zona norte». En v1 los miembros se eligen a mano; no hay condiciones libres.",
    create: "Crear grupo", table: "Grupos de registros", name: "Grupo", resource: "Recurso", members: "Miembros", membersCount: (n: number) => `${n} registros`,
    edit: (name: string) => `Editar ${name}`, editShort: "Editar", loading: "Cargando grupos", error: "No se pudieron cargar los grupos",
    emptyTitle: "Todavía no hay grupos de registros", emptyBody: "Crea uno para dar a un rol acceso a un conjunto concreto de registros.",
    createTitle: "Crear grupo de registros", editTitle: "Editar grupo", dialogBody: "Un grupo pertenece a un recurso de una app. Elige sus registros uno por uno.",
    groupName: "Nombre", nameError: "Escribe un nombre.", pick: "Registros del grupo", pickHint: "Clientes de Quotiva.", search: "Buscar clientes", placeholder: "Nombre o ciudad", none: "Ningún cliente coincide",
    selected: (n: number) => `${n} seleccionados`, remove: (name: string) => `Quitar ${name}`, membersError: "Elige al menos un registro.", save: "Guardar grupo", created: (name: string) => `Grupo «${name}» guardado.`,
  },
  en: {
    title: "Record groups", description: "Sets of records of one resource that you use as a scope in roles, for example “Group: North zone”. In v1 members are picked by hand; there are no free-form conditions.",
    create: "Create group", table: "Record groups", name: "Group", resource: "Resource", members: "Members", membersCount: (n: number) => `${n} records`,
    edit: (name: string) => `Edit ${name}`, editShort: "Edit", loading: "Loading groups", error: "Could not load the groups",
    emptyTitle: "No record groups yet", emptyBody: "Create one to give a role access to a specific set of records.",
    createTitle: "Create record group", editTitle: "Edit group", dialogBody: "A group belongs to one resource of one app. Pick its records one by one.",
    groupName: "Name", nameError: "Enter a name.", pick: "Group records", pickHint: "Quotiva clients.", search: "Search clients", placeholder: "Name or city", none: "No client matches",
    selected: (n: number) => `${n} selected`, remove: (name: string) => `Remove ${name}`, membersError: "Choose at least one record.", save: "Save group", created: (name: string) => `Group “${name}” saved.`,
  },
};

/** The resources whose records the demo can list for the member picker. */
const PICKABLE = ["quotiva.clients"];

/** F3 Record groups: list, create ("North zone") and edit with a manual member picker, per resource of an app. */
export function RecordGroupsPage({ defaultCreate }: RecordGroupsPageProps) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const send = useSend();
  const state = all<[RecordGroup[], Resource[], QuotivaClient[]]>(
    useApi<RecordGroup[]>("/api/v1/record-groups"),
    useApi<Resource[]>("/api/v1/resources"),
    useApi<QuotivaClient[]>("/api/v1/apps/quotiva/clients"),
  );
  const [changed, setChanged] = useState<RecordGroup[]>([]);
  const [dialog, setDialog] = useState<Partial<RecordGroup> | null>(defaultCreate ? { name: { es: defaultCreate.name, en: defaultCreate.name }, members: defaultCreate.members ?? [] } : null);
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <AccessFrame
      section="groups"
      title={text.title}
      description={text.description}
      actions={
        <Button variant="primary" onClick={() => setDialog({})} disabled={state.status !== "data"}>
          <Icon icon={FolderPlus} />
          {text.create}
        </Button>
      }
    >
      {() => (
        <DataState
          state={state}
          loading={text.loading}
          error={{ title: text.error, body: common.errorBody }}
          isEmpty={([groups]) => groups.length + changed.length === 0}
          empty={{ icon: Layers, title: text.emptyTitle, description: text.emptyBody, action: <Button variant="primary" onClick={() => setDialog({})}>{text.create}</Button> }}
        >
          {([stored, resources, clients]) => {
            const groups = [...stored.map((group) => changed.find((item) => item.id === group.id) ?? group), ...changed.filter((item) => !stored.some((group) => group.id === item.id))];
            const resourceName = (id: string) => {
              const resource = resources.find((item) => item.id === id);
              return resource ? `${resource.app[locale]} · ${resource.name[locale]}` : id;
            };
            const columns: DataTableColumn<RecordGroup>[] = [
              { id: "name", header: text.name, sortValue: (group) => group.name[locale], cell: (group) => <span className="font-medium text-ink">{group.name[locale]}</span> },
              { id: "resource", header: text.resource, cell: (group) => <Badge>{resourceName(group.resource)}</Badge> },
              {
                id: "members", header: text.members, sortValue: (group) => group.members.length,
                cell: (group) => (
                  <span className="grid">
                    <span>{text.membersCount(group.members.length)}</span>
                    <span className="text-xs text-ink-2">{group.members.map((id) => clients.find((client) => client.id === id)?.name ?? id).join(", ")}</span>
                  </span>
                ),
              },
            ];
            return (
              <>
                {notice && <Alert tone="ok" title={notice} onDismiss={() => setNotice(null)} dismissLabel={common.close} />}
                <DataTable
                  label={text.table}
                  columns={columns}
                  rows={groups}
                  rowId={(group) => group.id}
                  rowLabel={(group) => group.name[locale]}
                  copy={common.table}
                  stickyFirstColumn
                  rowActions={(group) => (
                    <Button size="sm" variant="ghost" aria-label={text.edit(group.name[locale])} onClick={() => setDialog(group)}>
                      <Icon icon={Pencil} />
                      {text.editShort}
                    </Button>
                  )}
                />
                {dialog && (
                  <GroupDialog
                    group={dialog}
                    resources={resources.filter((resource) => PICKABLE.includes(resource.id))}
                    clients={clients}
                    onClose={() => setDialog(null)}
                    onSave={async (group) => {
                      const saved = group.id ? (group as RecordGroup) : await send<RecordGroup>("POST", "/api/v1/record-groups", group);
                      setChanged((known) => [...known.filter((item) => item.id !== saved.id), saved]);
                      setNotice(text.created(saved.name[locale]));
                      setDialog(null);
                    }}
                  />
                )}
              </>
            );
          }}
        </DataState>
      )}
    </AccessFrame>
  );
}

function GroupDialog({ group, resources, clients, onClose, onSave }: { group: Partial<RecordGroup>; resources: Resource[]; clients: QuotivaClient[]; onClose: () => void; onSave: (group: Omit<RecordGroup, "id"> & { id?: string }) => Promise<void> }) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const [name, setName] = useState(group.name?.[locale] ?? "");
  const [resource, setResource] = useState(group.resource ?? resources[0]?.id ?? "");
  const [members, setMembers] = useState(group.members ?? []);
  const [tried, setTried] = useState(false);
  const nameError = tried && !name.trim() ? text.nameError : undefined;
  const membersError = tried && members.length === 0 ? text.membersError : undefined;
  return (
    <Dialog
      open
      side="end"
      onClose={onClose}
      title={group.id ? text.editTitle : text.createTitle}
      description={text.dialogBody}
      closeLabel={common.close}
      footer={
        <>
          <Button onClick={onClose}>{common.cancel}</Button>
          <Button variant="primary" type="submit" form="record-group">{text.save}</Button>
        </>
      }
    >
      <form
        id="record-group"
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (!name.trim() || members.length === 0) return;
          const label = name.trim();
          void onSave({ ...(group.id && { id: group.id }), name: group.id && group.name ? { ...group.name, [locale]: label } : { es: label, en: label }, resource, members });
        }}
      >
        <FormField label={text.groupName} error={nameError} required>
          {(field) => <Input value={name} onChange={(event) => setName(event.target.value)} invalid={Boolean(nameError)} {...field} />}
        </FormField>
        <FormField label={text.resource}>
          {(field) => (
            <Select id={field.id} value={resource} onChange={(event) => setResource(event.target.value)} disabled={Boolean(group.id)}>
              {resources.map((item) => <option key={item.id} value={item.id}>{`${item.app[locale]} · ${item.name[locale]}`}</option>)}
            </Select>
          )}
        </FormField>
        <MultiSelect
          label={text.pick}
          hint={membersError ?? text.pickHint}
          options={clients.map((client) => ({ value: client.id, label: client.name, description: client.city }))}
          value={members}
          onChange={setMembers}
          search={{ label: text.search, placeholder: text.placeholder }}
          noResults={text.none}
          summary={text.selected}
          removeLabel={text.remove}
        />
        {membersError && <Text size="sm" tone="bad">{membersError}</Text>}
      </form>
    </Dialog>
  );
}
