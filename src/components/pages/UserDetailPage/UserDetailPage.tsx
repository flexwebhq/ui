import { ArrowLeft, Eye, KeyRound, Save, ShieldCheck, ShieldOff, UserX } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Heading, Icon, Select, Text } from "@/components/atoms";
import { Alert, AuditEntry, MultiSelect } from "@/components/molecules";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, AuditEntry as AuditItem, RecordGroup, Resource, SiteUser, Team } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { EffectivePermissions } from "../access/EffectivePermissions";
import { ACCESS_COPY, DataState, formatDate } from "../access/shared";
import { all, useApi, useSend } from "../access/useApi";

export type UserDetailPageProps = {
  userId: string;
  /** Starts "View as" for this user (the flow story opens the reason dialog). */
  onViewAs?: (userId: string) => void;
  /** Back to the users list. */
  onBack?: () => void;
};

const COPY = {
  es: {
    back: "Usuarios", loading: "Cargando el usuario", error: "No se pudo cargar el usuario",
    identity: "Identidad", email: "Correo", phone: "Teléfono", sharedPhone: "Este teléfono también lo usa otra cuenta: cada cuenta es independiente.", noPhone: "Sin teléfono", lastSeen: "Último acceso",
    access: "Roles y grupo", rolesLabel: "Roles", rolesHint: "Los roles se suman; una denegación explícita siempre gana.", externalHint: "Usuario externo: solo puede tener roles externos.",
    team: "Grupo", noTeam: "Sin grupo", save: "Guardar cambios", saved: "Cambios guardados.", saveError: "No se pudieron guardar los cambios.", selected: (n: number) => `${n} roles`,
    login: "Inicio de sesión", methods: "Métodos vinculados", twoFactorOn: "Verificación en dos pasos activa", twoFactorOff: "Sin verificación en dos pasos (es opcional)",
    viewAs: "Ver como", viewAsHint: "Solo lectura, hasta 30 minutos, con motivo y auditado.", suspendedHint: "No se puede ver como un usuario suspendido.",
    effective: {
      title: "Permisos efectivos", description: "Lo que esta persona puede hacer con todos sus roles juntos. Lo que ves aquí es lo que se aplica.", table: "Permisos efectivos por recurso",
      resource: "Recurso", explain: "Explicar un permiso", explainResource: "Recurso", explainAction: "Acción", fieldGroups: "Campos sensibles visibles", noFieldGroups: "ninguno",
    },
    audit: "Actividad reciente", noAudit: "Sin actividad registrada.", reason: "Motivo", changes: "Cambios",
    category: { acl: "Permisos", support: "Soporte", action: "Acción", denial: "Denegación" },
  },
  en: {
    back: "Users", loading: "Loading the user", error: "Could not load the user",
    identity: "Identity", email: "Email", phone: "Phone", sharedPhone: "Another account also uses this phone: each account is independent.", noPhone: "No phone", lastSeen: "Last seen",
    access: "Roles and group", rolesLabel: "Roles", rolesHint: "Roles add up; an explicit deny always wins.", externalHint: "External user: only external roles.",
    team: "Group", noTeam: "No group", save: "Save changes", saved: "Changes saved.", saveError: "Could not save the changes.", selected: (n: number) => `${n} roles`,
    login: "Sign-in", methods: "Linked methods", twoFactorOn: "Two-step verification on", twoFactorOff: "No two-step verification (it is optional)",
    viewAs: "View as", viewAsHint: "Read-only, up to 30 minutes, with a reason, audited.", suspendedHint: "You cannot view as a suspended user.",
    effective: {
      title: "Effective permissions", description: "What this person can do with all their roles together. What you see here is what is applied.", table: "Effective permissions by resource",
      resource: "Resource", explain: "Explain a permission", explainResource: "Resource", explainAction: "Action", fieldGroups: "Visible sensitive fields", noFieldGroups: "none",
    },
    audit: "Recent activity", noAudit: "No recorded activity.", reason: "Reason", changes: "Changes",
    category: { acl: "Permissions", support: "Support", action: "Action", denial: "Denial" },
  },
};

export const AUDIT_TONE = { acl: "neutral", support: "accent", action: "neutral", denial: "bad" } as const;

/** F3 User detail: identity, roles and group, login methods and 2FA, effective permissions with "explain", audit tail, "View as". */
export function UserDetailPage({ userId, onViewAs, onBack }: UserDetailPageProps) {
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const state = all<[SiteUser[], AccessRole[], Team[], Resource[], RecordGroup[], AuditItem[]]>(
    useApi<SiteUser[]>("/api/v1/users"),
    useApi<AccessRole[]>("/api/v1/roles"),
    useApi<Team[]>("/api/v1/teams"),
    useApi<Resource[]>("/api/v1/resources"),
    useApi<RecordGroup[]>("/api/v1/record-groups"),
    useApi<AuditItem[]>(`/api/v1/audit?user=${userId}`),
  );
  const user = state.status === "data" ? state.data[0].find((item) => item.id === userId) : undefined;
  return (
    <AccessFrame
      section="users"
      title={user?.name ?? text.back}
      description={user?.email}
      actions={
        <>
          {onBack && (
            <Button variant="ghost" onClick={onBack}>
              <Icon icon={ArrowLeft} />
              {text.back}
            </Button>
          )}
          {user && (
            <Button onClick={() => onViewAs?.(user.id)} disabled={user.status !== "active"} title={user.status === "active" ? text.viewAsHint : text.suspendedHint}>
              <Icon icon={Eye} />
              {text.viewAs}
            </Button>
          )}
        </>
      }
    >
      {() => (
        <DataState state={state} loading={text.loading} error={{ title: text.error, body: common.errorBody }}>
          {([users, roles, teams, resources, groups, audit]) =>
            user ? <Detail key={user.id} user={user} users={users} roles={roles} teams={teams} resources={resources} groups={groups} audit={audit} /> : <Alert tone="bad" title={text.error}>{common.errorBody}</Alert>
          }
        </DataState>
      )}
    </AccessFrame>
  );
}

function Detail({ user, users, roles, teams, resources, groups, audit }: { user: SiteUser; users: SiteUser[]; roles: AccessRole[]; teams: Team[]; resources: Resource[]; groups: RecordGroup[]; audit: AuditItem[] }) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const send = useSend();
  const [saved, setSaved] = useState(user);
  const [picked, setPicked] = useState(user.roles);
  const [team, setTeam] = useState(user.team ?? "");
  const [notice, setNotice] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const dirty = picked.join() !== saved.roles.join() || team !== (saved.team ?? "");
  const draft: SiteUser = { ...saved, roles: picked, team: team || null };
  const sharedPhone = user.phone !== null && users.some((other) => other.id !== user.id && other.phone === user.phone);
  const name = (id: string) => users.find((item) => item.id === id)?.name ?? id;

  const save = async () => {
    try {
      const next = await send<SiteUser>("PATCH", `/api/v1/users/${user.id}`, { roles: picked, team: team || null });
      setSaved(next);
      setNotice({ tone: "ok", text: text.saved });
    } catch {
      setNotice({ tone: "bad", text: text.saveError });
    }
  };

  return (
    <div className="grid gap-6 @5xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-6">
        <section aria-labelledby="identity" className="grid gap-2 rounded-md bg-surface p-4 shadow-ring">
          <Heading level={2} size="lg" id="identity">{text.identity}</Heading>
          <dl className="grid gap-1 text-sm">
            <div><dt className="inline text-ink-2">{text.email}: </dt><dd className="inline text-ink">{user.email}</dd></div>
            <div><dt className="inline text-ink-2">{text.phone}: </dt><dd className="inline text-ink">{user.phone ?? text.noPhone}</dd></div>
            <div><dt className="inline text-ink-2">{text.lastSeen}: </dt><dd className="inline text-ink">{user.lastSeenAt ? formatDate(user.lastSeenAt, locale, true) : common.never}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-1">
            <Badge tone={user.status === "active" ? "ok" : "bad"}>{common.status[user.status]}</Badge>
            {user.external && <Badge tone="accent">{common.external}</Badge>}
          </div>
          {sharedPhone && <Text size="xs" tone="muted">{text.sharedPhone}</Text>}
        </section>

        <section aria-labelledby="access" className="grid gap-3 rounded-md bg-surface p-4 shadow-ring">
          <Heading level={2} size="lg" id="access">{text.access}</Heading>
          {notice && <Alert tone={notice.tone} title={notice.text} onDismiss={() => setNotice(null)} dismissLabel={common.close} />}
          <MultiSelect
            label={text.rolesLabel}
            hint={user.external ? text.externalHint : text.rolesHint}
            options={roles.map((role) => ({ value: role.id, label: role.name[locale], description: role.description[locale], disabled: role.external !== user.external }))}
            value={picked}
            onChange={setPicked}
            summary={text.selected}
          />
          <label className="grid gap-1 text-sm font-medium text-ink">
            {text.team}
            <Select value={team} onChange={(event) => setTeam(event.target.value)}>
              <option value="">{text.noTeam}</option>
              {teams.map((item) => <option key={item.id} value={item.id}>{item.name[locale]}</option>)}
            </Select>
          </label>
          <Button variant="primary" onClick={save} disabled={!dirty} className="justify-self-start">
            <Icon icon={Save} />
            {text.save}
          </Button>
        </section>

        <section aria-labelledby="login" className="grid gap-2 rounded-md bg-surface p-4 shadow-ring">
          <Heading level={2} size="lg" id="login">{text.login}</Heading>
          <Text size="sm" tone="muted">{text.methods}</Text>
          <ul className="flex flex-wrap gap-1">
            {user.logins.map((method) => (
              <li key={method}><Badge><Icon icon={KeyRound} size="sm" />{common.logins[method]}</Badge></li>
            ))}
          </ul>
          <Text size="sm" tone={user.twoFactor ? "ok" : "muted"} className="flex items-center gap-1.5">
            <Icon icon={user.twoFactor ? ShieldCheck : ShieldOff} />
            {user.twoFactor ? text.twoFactorOn : text.twoFactorOff}
          </Text>
        </section>
      </div>

      <div className="grid min-w-0 content-start gap-6">
        <EffectivePermissions
          user={draft}
          roles={roles.filter((role) => picked.includes(role.id))}
          resources={resources}
          groups={groups}
          initial={{ resource: "quotiva.clients", action: "view" }}
          copy={text.effective}
        />
        <section aria-labelledby="audit-tail" className="grid gap-2">
          <Heading level={2} size="lg" id="audit-tail">{text.audit}</Heading>
          {audit.length === 0 ? (
            <Text tone="muted" className="flex items-center gap-1.5"><Icon icon={UserX} />{text.noAudit}</Text>
          ) : (
            <ol className="grid">
              {audit.slice(0, 3).map((entry) => (
                <AuditEntry
                  key={entry.id}
                  actor={name(entry.actor)}
                  summary={entry.summary[locale]}
                  at={formatDate(entry.at, locale, true)}
                  dateTime={entry.at}
                  category={{ label: text.category[entry.category], tone: AUDIT_TONE[entry.category] }}
                  reason={entry.reason && { label: text.reason, text: entry.reason[locale] }}
                  changes={entry.changes?.map((change) => ({ ...change, field: change.field[locale] }))}
                  changesLabel={text.changes}
                />
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
