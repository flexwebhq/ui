import { Copy, Pencil, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Icon, Input, Select, Text } from "@/components/atoms";
import { Alert, Dialog, FormField } from "@/components/molecules";
import { DataTable, type DataTableColumn } from "@/components/organisms/DataTable/DataTable";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, SiteUser } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { ACCESS_COPY, DataState } from "../access/shared";
import { all, useApi, useSend } from "../access/useApi";

export type RolesPageProps = {
  /** Opens the permission editor of a role. */
  onOpenRole?: (roleId: string) => void;
  /** Opens the create dialog on load, optionally as a copy of a role (story states). */
  defaultCreate?: { copyFrom?: string };
};

const COPY = {
  es: {
    title: "Roles", description: "Roles planos del sitio: una matriz de permisos por rol. Una persona puede tener varios y se suman.", create: "Crear rol",
    table: "Roles del sitio", name: "Rol", users: "Personas", kind: "Tipo", internal: "Interno", external: "Externo", system: "Integrado",
    edit: (name: string) => `Editar ${name}`, copy: (name: string) => `Copiar ${name}`, editShort: "Editar", copyShort: "Copiar",
    loading: "Cargando roles", error: "No se pudieron cargar los roles",
    createTitle: "Crear rol", createBody: "Empieza vacío o copia otro rol y ajusta su matriz.", roleName: "Nombre del rol", copyFrom: "Copiar permisos de", empty: "Ninguno (empezar vacío)",
    nameError: "Escribe un nombre.", save: "Crear rol", created: (name: string) => `Rol «${name}» creado.`, copyOf: (name: string) => `${name} (copia)`,
  },
  en: {
    title: "Roles", description: "Flat roles of the site: one permission matrix per role. A person can hold several and they add up.", create: "Create role",
    table: "Site roles", name: "Role", users: "People", kind: "Kind", internal: "Internal", external: "External", system: "Built-in",
    edit: (name: string) => `Edit ${name}`, copy: (name: string) => `Copy ${name}`, editShort: "Edit", copyShort: "Copy",
    loading: "Loading roles", error: "Could not load the roles",
    createTitle: "Create role", createBody: "Start empty or copy another role and adjust its matrix.", roleName: "Role name", copyFrom: "Copy permissions from", empty: "None (start empty)",
    nameError: "Enter a name.", save: "Create role", created: (name: string) => `Role “${name}” created.`, copyOf: (name: string) => `${name} (copy)`,
  },
};

/** F3 Roles: list with the people holding each role, create from scratch or by copying another role. */
export function RolesPage({ onOpenRole, defaultCreate }: RolesPageProps) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const send = useSend();
  const state = all<[AccessRole[], SiteUser[]]>(useApi<AccessRole[]>("/api/v1/roles"), useApi<SiteUser[]>("/api/v1/users"));
  const [createdRoles, setCreatedRoles] = useState<AccessRole[]>([]);
  const [dialog, setDialog] = useState<{ copyFrom?: string } | null>(defaultCreate ?? null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <AccessFrame
      section="roles"
      title={text.title}
      description={text.description}
      actions={
        <Button variant="primary" onClick={() => setDialog({})} disabled={state.status !== "data"}>
          <Icon icon={Plus} />
          {text.create}
        </Button>
      }
    >
      {() => (
        <DataState state={state} loading={text.loading} error={{ title: text.error, body: common.errorBody }}>
          {([stored, users]) => {
            const roles = [...stored, ...createdRoles];
            const columns: DataTableColumn<AccessRole>[] = [
              {
                id: "name", header: text.name, sortValue: (role) => role.name[locale],
                cell: (role) => (
                  <span className="grid">
                    <span className="font-medium text-ink">{role.name[locale]}</span>
                    <span className="text-xs text-ink-2">{role.description[locale]}</span>
                  </span>
                ),
              },
              { id: "users", header: text.users, sortValue: (role) => users.filter((user) => user.roles.includes(role.id)).length, cell: (role) => String(users.filter((user) => user.roles.includes(role.id)).length) },
              {
                id: "kind", header: text.kind,
                cell: (role) => (
                  <span className="flex flex-wrap gap-1">
                    <Badge tone={role.external ? "accent" : "neutral"}>{role.external ? text.external : text.internal}</Badge>
                    {role.system && <Badge><Icon icon={ShieldCheck} size="sm" />{text.system}</Badge>}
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
                  rows={roles}
                  rowId={(role) => role.id}
                  rowLabel={(role) => role.name[locale]}
                  copy={common.table}
                  stickyFirstColumn
                  rowActions={(role) => (
                    <span className="inline-flex gap-1">
                      <Button size="sm" variant="ghost" aria-label={text.edit(role.name[locale])} onClick={() => onOpenRole?.(role.id)}><Icon icon={Pencil} />{text.editShort}</Button>
                      <Button size="sm" variant="ghost" aria-label={text.copy(role.name[locale])} onClick={() => setDialog({ copyFrom: role.id })}><Icon icon={Copy} />{text.copyShort}</Button>
                    </span>
                  )}
                />
                {dialog && (
                  <CreateRoleDialog
                    roles={roles}
                    copyFrom={dialog.copyFrom}
                    onClose={() => setDialog(null)}
                    onCreate={async (name, copyFrom) => {
                      const role = await send<AccessRole>("POST", "/api/v1/roles", { name: { es: name, en: name }, copyFrom });
                      setCreatedRoles((known) => [...known, role]);
                      setNotice(text.created(name));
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

function CreateRoleDialog({ roles, copyFrom, onClose, onCreate }: { roles: AccessRole[]; copyFrom?: string; onClose: () => void; onCreate: (name: string, copyFrom?: string) => Promise<void> }) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const source = roles.find((role) => role.id === copyFrom);
  const [name, setName] = useState(source ? text.copyOf(source.name[locale]) : "");
  const [from, setFrom] = useState(copyFrom ?? "");
  const [tried, setTried] = useState(false);
  const error = tried && !name.trim() ? text.nameError : undefined;
  return (
    <Dialog
      open
      onClose={onClose}
      title={text.createTitle}
      description={text.createBody}
      closeLabel={common.close}
      footer={
        <>
          <Button onClick={onClose}>{common.cancel}</Button>
          <Button variant="primary" type="submit" form="create-role">{text.save}</Button>
        </>
      }
    >
      <form
        id="create-role"
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (name.trim()) void onCreate(name.trim(), from || undefined);
        }}
      >
        <FormField label={text.roleName} error={error} required>
          {(field) => <Input value={name} onChange={(event) => setName(event.target.value)} invalid={Boolean(error)} {...field} />}
        </FormField>
        <FormField label={text.copyFrom}>
          {(field) => (
            <Select value={from} onChange={(event) => setFrom(event.target.value)} id={field.id} aria-describedby={field["aria-describedby"]}>
              <option value="">{text.empty}</option>
              {roles.map((role) => <option key={role.id} value={role.id}>{role.name[locale]}</option>)}
            </Select>
          )}
        </FormField>
        {from && <Text size="sm" tone="muted">{roles.find((role) => role.id === from)?.description[locale]}</Text>}
      </form>
    </Dialog>
  );
}
