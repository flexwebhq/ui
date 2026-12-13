import { MailPlus, Send, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Heading, Icon, Input, Text } from "@/components/atoms";
import { Alert, Dialog, EmptyState, FilterBar, FormField } from "@/components/molecules";
import { MultiSelect } from "@/components/molecules/MultiSelect/MultiSelect";
import { DataTable, type DataTableColumn } from "@/components/organisms/DataTable/DataTable";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, Invitation, SiteUser, Team } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { ACCESS_COPY, DataState, formatDate, roleNames } from "../access/shared";
import { all, useApi, useSend } from "../access/useApi";

export type UsersPageProps = {
  /** Opens a user's detail (the flow story navigates; alone it does nothing). */
  onOpenUser?: (userId: string) => void;
  /** Opens the invite dialog on load (a story state). */
  defaultInviteOpen?: boolean;
};

const COPY = {
  es: {
    title: "Usuarios", description: "Las personas de este sitio, sus roles y sus invitaciones.", invite: "Invitar usuario",
    filters: "Filtrar usuarios", search: "Buscar", searchPlaceholder: "Nombre o correo", role: "Rol", status: "Estado", group: "Grupo", any: "Todos", clear: "Limpiar filtros",
    summary: (shown: number, total: number) => `${shown} de ${total} usuarios`,
    table: "Usuarios del sitio", name: "Nombre", roles: "Roles", lastSeen: "Último acceso", twoFactor: "2FA", on: "Activa", off: "No",
    open: (name: string) => `Abrir ${name}`, suspend: "Suspender", suspended: (n: number) => `${n} usuarios suspendidos.`,
    loading: "Cargando usuarios", error: "No se pudieron cargar los usuarios",
    emptyTitle: "Todavía no hay usuarios", emptyBody: "Invita a la primera persona del equipo.",
    noResults: "Ningún usuario coincide con los filtros",
    pending: "Invitaciones pendientes", pendingTable: "Invitaciones pendientes", email: "Correo", sent: "Enviada", expires: "Vence", noPending: "No hay invitaciones pendientes.",
    inviteTitle: "Invitar usuario", inviteBody: "Le enviaremos un correo para crear su acceso a ICYP con los roles que elijas.", inviteRoles: "Roles", inviteRolesHint: "Puedes asignar varios: se suman.",
    send: "Enviar invitación", emailError: "Escribe un correo válido.", rolesError: "Elige al menos un rol.", sentOk: (email: string) => `Invitación enviada a ${email}.`, rolesSelected: (n: number) => `${n} seleccionados`,
  },
  en: {
    title: "Users", description: "The people of this site, their roles and their invitations.", invite: "Invite user",
    filters: "Filter users", search: "Search", searchPlaceholder: "Name or email", role: "Role", status: "Status", group: "Group", any: "All", clear: "Clear filters",
    summary: (shown: number, total: number) => `${shown} of ${total} users`,
    table: "Site users", name: "Name", roles: "Roles", lastSeen: "Last seen", twoFactor: "2FA", on: "On", off: "No",
    open: (name: string) => `Open ${name}`, suspend: "Suspend", suspended: (n: number) => `${n} users suspended.`,
    loading: "Loading users", error: "Could not load the users",
    emptyTitle: "No users yet", emptyBody: "Invite the first person of the team.",
    noResults: "No user matches the filters",
    pending: "Pending invitations", pendingTable: "Pending invitations", email: "Email", sent: "Sent", expires: "Expires", noPending: "No pending invitations.",
    inviteTitle: "Invite user", inviteBody: "We will email them a link to create their access to ICYP with the roles you choose.", inviteRoles: "Roles", inviteRolesHint: "You can assign several: they add up.",
    send: "Send invitation", emailError: "Enter a valid email.", rolesError: "Choose at least one role.", sentOk: (email: string) => `Invitation sent to ${email}.`, rolesSelected: (n: number) => `${n} selected`,
  },
};

const fold = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** F3 Users: list with search and filters, bulk suspend, invite dialog and pending invitations. */
export function UsersPage({ onOpenUser, defaultInviteOpen = false }: UsersPageProps) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const send = useSend();
  const state = all<[SiteUser[], AccessRole[], Team[], Invitation[]]>(
    useApi<SiteUser[]>("/api/v1/users"),
    useApi<AccessRole[]>("/api/v1/roles"),
    useApi<Team[]>("/api/v1/teams"),
    useApi<Invitation[]>("/api/v1/invitations"),
  );
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [team, setTeam] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [suspendedIds, setSuspendedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(defaultInviteOpen);
  const [sentInvitations, setSentInvitations] = useState<Invitation[]>([]);

  const users = useMemo(
    () => (state.status === "data" ? state.data[0].map((user) => (suspendedIds.includes(user.id) ? { ...user, status: "suspended" as const } : user)) : []),
    [state, suspendedIds],
  );
  const shown = users.filter(
    (user) =>
      (!query || fold(`${user.name} ${user.email}`).includes(fold(query))) &&
      (!role || user.roles.includes(role)) &&
      (!status || user.status === status) &&
      (!team || user.team === team),
  );

  return (
    <AccessFrame
      section="users"
      title={text.title}
      description={text.description}
      actions={
        <Button variant="primary" onClick={() => setInviteOpen(true)} disabled={state.status !== "data"}>
          <Icon icon={UserPlus} />
          {text.invite}
        </Button>
      }
    >
      {() => (
        <DataState
          state={state}
          loading={text.loading}
          error={{ title: text.error, body: common.errorBody }}
          isEmpty={([list]) => list.length === 0}
          empty={{ icon: Users, title: text.emptyTitle, description: text.emptyBody }}
        >
          {([, roles, teams, invitations]) => {
            const columns: DataTableColumn<SiteUser>[] = [
              {
                id: "name", header: text.name, sortValue: (user) => user.name,
                cell: (user) => (
                  <span className="grid">
                    <span className="font-medium text-ink">{user.name}</span>
                    <span className="text-xs text-ink-2">{user.email}</span>
                  </span>
                ),
              },
              {
                id: "roles", header: text.roles,
                cell: (user) => (
                  <span className="flex flex-wrap gap-1">
                    {user.roles.length === 0 ? <Text as="span" size="sm" tone="muted">{common.noRoles}</Text> : roleNames(user.roles, roles, locale).map((name) => <Badge key={name}>{name}</Badge>)}
                    {user.external && <Badge tone="accent">{common.external}</Badge>}
                  </span>
                ),
              },
              { id: "group", header: text.group, sortValue: (user) => user.team ?? "", cell: (user) => teams.find((item) => item.id === user.team)?.name[locale] ?? "—" },
              { id: "status", header: text.status, sortValue: (user) => user.status, cell: (user) => <Badge tone={user.status === "active" ? "ok" : "bad"}>{common.status[user.status]}</Badge> },
              { id: "2fa", header: text.twoFactor, cell: (user) => (user.twoFactor ? text.on : text.off) },
              { id: "lastSeen", header: text.lastSeen, sortValue: (user) => user.lastSeenAt ?? "", cell: (user) => (user.lastSeenAt ? formatDate(user.lastSeenAt, locale) : common.never) },
            ];
            const pending = [...sentInvitations, ...invitations];
            const options = (items: { id: string; name: Record<string, string> }[]) => [{ value: "", label: text.any }, ...items.map((item) => ({ value: item.id, label: item.name[locale] ?? item.id }))];
            return (
              <>
                {notice && <Alert tone="ok" title={notice} onDismiss={() => setNotice(null)} dismissLabel={common.close} />}
                <FilterBar
                  label={text.filters}
                  search={{ label: text.search, placeholder: text.searchPlaceholder, value: query, onChange: setQuery }}
                  filters={[
                    { id: "role", label: text.role, value: role, onChange: setRole, options: options(roles) },
                    { id: "status", label: text.status, value: status, onChange: setStatus, options: [{ value: "", label: text.any }, { value: "active", label: common.status.active }, { value: "suspended", label: common.status.suspended }] },
                    { id: "group", label: text.group, value: team, onChange: setTeam, options: options(teams) },
                  ]}
                  onClear={() => {
                    setQuery("");
                    setRole("");
                    setStatus("");
                    setTeam("");
                  }}
                  clearLabel={text.clear}
                  summary={text.summary(shown.length, users.length)}
                />
                <DataTable
                  label={text.table}
                  columns={columns}
                  rows={shown}
                  rowId={(user) => user.id}
                  rowLabel={(user) => user.name}
                  copy={common.table}
                  defaultSort={{ columnId: "name", direction: "asc" }}
                  stickyFirstColumn
                  selection={{ selected, onChange: setSelected }}
                  bulkActions={(ids) => (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        setSuspendedIds((known) => [...new Set([...known, ...ids])]);
                        setNotice(text.suspended(ids.length));
                        setSelected([]);
                      }}
                    >
                      {text.suspend}
                    </Button>
                  )}
                  rowActions={(user) => (
                    <Button size="sm" variant="ghost" aria-label={text.open(user.name)} onClick={() => onOpenUser?.(user.id)}>
                      {text.open("").trim()}
                    </Button>
                  )}
                  empty={<EmptyState icon={Users} title={text.noResults} headingLevel={3} />}
                />
                <section aria-labelledby="pending-invitations" className="grid gap-3">
                  <Heading level={2} size="lg" id="pending-invitations">{`${text.pending} (${pending.length})`}</Heading>
                  {pending.length === 0 ? (
                    <Text tone="muted">{text.noPending}</Text>
                  ) : (
                    <ul className="grid divide-y divide-line rounded-md shadow-ring" aria-label={text.pendingTable}>
                      {pending.map((invitation) => (
                        <li key={invitation.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-sm">
                          <Icon icon={MailPlus} className="text-ink-2" />
                          <span className="min-w-48 flex-1 font-medium text-ink">{invitation.email}</span>
                          <span className="flex gap-1">{roleNames(invitation.roles, roles, locale).map((name) => <Badge key={name}>{name}</Badge>)}</span>
                          <Text as="span" size="sm" tone="muted">{`${text.sent} ${formatDate(invitation.sentAt, locale)} · ${text.expires} ${formatDate(invitation.expiresAt, locale)}`}</Text>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
                <InviteDialog
                  open={inviteOpen}
                  roles={roles}
                  onClose={() => setInviteOpen(false)}
                  onSend={async (email, roleIds) => {
                    const invitation = await send<Invitation>("POST", "/api/v1/invitations", { email, roles: roleIds });
                    setSentInvitations((known) => [invitation, ...known]);
                    setNotice(text.sentOk(email));
                    setInviteOpen(false);
                  }}
                />
              </>
            );
          }}
        </DataState>
      )}
    </AccessFrame>
  );
}

function InviteDialog({ open, roles, onClose, onSend }: { open: boolean; roles: AccessRole[]; onClose: () => void; onSend: (email: string, roles: string[]) => Promise<void> }) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const [email, setEmail] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const emailError = tried && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? text.emailError : undefined;
  const rolesError = tried && picked.length === 0 ? text.rolesError : undefined;
  const reset = () => {
    setEmail("");
    setPicked([]);
    setTried(false);
  };
  return (
    <Dialog
      open={open}
      onClose={() => (reset(), onClose())}
      title={text.inviteTitle}
      description={text.inviteBody}
      closeLabel={common.close}
      footer={
        <>
          <Button onClick={() => (reset(), onClose())}>{common.cancel}</Button>
          <Button
            variant="primary"
            type="submit"
            form="invite-form"
          >
            <Icon icon={Send} />
            {text.send}
          </Button>
        </>
      }
    >
      <form
        id="invite-form"
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || picked.length === 0) return;
          void onSend(email, picked).then(reset);
        }}
      >
        <FormField label={text.email} error={emailError} required>
          {(field) => <Input type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} invalid={Boolean(emailError)} {...field} />}
        </FormField>
        <MultiSelect
          label={text.inviteRoles}
          hint={rolesError ?? text.inviteRolesHint}
          options={roles.map((role) => ({ value: role.id, label: role.name[locale], description: role.description[locale] }))}
          value={picked}
          onChange={setPicked}
          summary={text.rolesSelected}
        />
      </form>
    </Dialog>
  );
}
