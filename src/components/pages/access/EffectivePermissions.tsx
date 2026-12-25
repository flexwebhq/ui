// "Effective permissions": what a user can really do with all their roles together (union, deny wins, closed by
// default), with an "explain" of one resource and action. Used by user detail and the role editor preview.
import { Ban, Check, Minus } from "lucide-react";
import { useId, useState } from "react";
import { Heading, Icon, Select, Text } from "@/components/atoms";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, ActionId, RecordGroup, Resource, Scope, SiteUser } from "@/fixtures/access-types";
import { effectivePermissions, explain, grantedFieldGroups, type Decision } from "@/fixtures/acl";
import type { Locale } from "@/fixtures/types";

export const ACTIONS: ActionId[] = ["view", "create", "edit", "delete", "export", "approve", "view_as"];

export const ACL_COPY = {
  es: {
    actions: { view: "Ver", create: "Crear", edit: "Editar", delete: "Eliminar", export: "Exportar", approve: "Aprobar", view_as: "Ver como" } as Record<ActionId, string>,
    named: { own: "Propios", team: "Mi equipo", all: "Todos" },
    group: (name: string) => `Grupo: ${name}`,
    allow: "Permitido", deny: "Denegado", none: "Sin permiso",
    sentence: {
      granted: (roles: string, scopes: string) => `Sí: lo permite ${roles}${scopes ? ` con alcance ${scopes}` : ""}.`,
      denied: (roles: string) => `No: ${roles} lo deniega explícitamente, y una denegación siempre gana.`,
      "not-granted": () => "No: ningún rol lo concede (todo está cerrado por defecto).",
      "requires-rule": () => "No: este recurso necesita un alcance y el rol no lo define.",
      "external-core": () => "No: los usuarios externos nunca reciben permisos de usuarios, roles ni auditoría.",
    },
  },
  en: {
    actions: { view: "View", create: "Create", edit: "Edit", delete: "Delete", export: "Export", approve: "Approve", view_as: "View as" } as Record<ActionId, string>,
    named: { own: "Own", team: "My team", all: "All" },
    group: (name: string) => `Group: ${name}`,
    allow: "Allowed", deny: "Denied", none: "No permission",
    sentence: {
      granted: (roles: string, scopes: string) => `Yes: ${roles} allows it${scopes ? ` with scope ${scopes}` : ""}.`,
      denied: (roles: string) => `No: ${roles} denies it explicitly, and a deny always wins.`,
      "not-granted": () => "No: no role grants it (everything is closed by default).",
      "requires-rule": () => "No: this resource needs a scope and the role does not define one.",
      "external-core": () => "No: external users never get users, roles or audit permissions.",
    },
  },
};

type AclCopy = (typeof ACL_COPY)["es"];

export const scopeLabel = (scope: Scope, groups: readonly RecordGroup[], copy: AclCopy, locale: Locale) =>
  scope.kind === "named" ? copy.named[scope.id] : copy.group(groups.find((group) => group.id === scope.id)?.name[locale] ?? scope.id);

/** One sentence that explains a decision, naming the roles and scopes. */
export function explainSentence(decision: Decision, roles: readonly AccessRole[], groups: readonly RecordGroup[], copy: AclCopy, locale: Locale) {
  const names = [...new Set(decision.sources.map((source) => roles.find((role) => role.id === source.role)?.name[locale] ?? source.role))].join(", ");
  const scopes = decision.scopes.map((scope) => scopeLabel(scope, groups, copy, locale)).join(", ");
  if (decision.reason === "granted") return copy.sentence.granted(names, scopes);
  if (decision.reason === "denied") return copy.sentence.denied(names);
  return copy.sentence[decision.reason]();
}

export type EffectivePermissionsProps = {
  user: SiteUser;
  roles: AccessRole[];
  resources: Resource[];
  groups: RecordGroup[];
  /** The resource and action the explain starts on. */
  initial?: { resource: string; action: ActionId };
  copy: { title: string; description: string; table: string; resource: string; explain: string; explainResource: string; explainAction: string; fieldGroups: string; noFieldGroups: string };
};

export function EffectivePermissions({ user, roles, resources, groups, initial, copy }: EffectivePermissionsProps) {
  const locale = useLocale();
  const acl = useCopy(ACL_COPY);
  const id = useId();
  const [resourceId, setResourceId] = useState(initial?.resource ?? resources[0]?.id ?? "");
  const resource = resources.find((candidate) => candidate.id === resourceId) ?? resources[0];
  const [action, setAction] = useState<ActionId>(initial?.action ?? "view");
  const current = resource?.actions.includes(action) ? action : (resource?.actions[0] ?? "view");
  const rows = effectivePermissions(user, roles, resources);
  const fields = grantedFieldGroups(roles)
    .map((groupId) => resources.flatMap((item) => item.fieldGroups ?? []).find((group) => group.id === groupId)?.name[locale])
    .filter(Boolean);
  const cell = (decision: Decision | undefined) => {
    if (!decision) return <span className="text-ink-2">·</span>;
    if (decision.effect === "allow")
      return (
        <span className="inline-flex items-center gap-1 text-ok">
          <Icon icon={Check} label={acl.allow} />
          <span className="text-xs text-ink">{decision.scopes.map((scope) => scopeLabel(scope, groups, acl, locale)).join(", ")}</span>
        </span>
      );
    if (decision.effect === "deny") return <Icon icon={Ban} label={acl.deny} className="text-bad" />;
    return <Icon icon={Minus} label={acl.none} className="text-ink-2" />;
  };
  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-3">
      <div className="grid gap-1">
        <Heading level={2} size="lg" id={`${id}-title`}>{copy.title}</Heading>
        <Text size="sm" tone="muted">{copy.description}</Text>
      </div>
      {/* Read-only table that scrolls sideways: the region takes focus so keyboard users can scroll it. */}
      <div role="region" aria-label={copy.table} tabIndex={0} className="overflow-x-auto rounded-md shadow-ring">
        <table aria-label={copy.table} className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-inset text-left text-xs text-ink-2">
              <th scope="col" className="sticky left-0 z-10 bg-inset px-3 py-2 font-medium">{copy.resource}</th>
              {ACTIONS.map((item) => <th key={item} scope="col" className="px-2 py-2 font-medium">{acl.actions[item]}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.resource.id} className="border-b border-line last:border-0">
                <th scope="row" className="sticky left-0 z-10 bg-surface px-3 py-2 text-left font-medium text-ink">
                  {row.resource.name[locale]} <span className="block text-xs font-normal text-ink-2">{row.resource.app[locale]}</span>
                </th>
                {ACTIONS.map((item) => <td key={item} className="px-2 py-2">{cell(row.actions[item])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Text size="sm">
        <span className="font-medium">{copy.fieldGroups}: </span>
        {fields.length > 0 ? fields.join(", ") : copy.noFieldGroups}
      </Text>
      <div className="grid gap-2 rounded-md bg-inset p-3">
        <Heading level={3} size="base">{copy.explain}</Heading>
        <div className="flex flex-wrap gap-2">
          <label className="grid gap-1 text-xs text-ink-2">
            {copy.explainResource}
            <Select value={resource?.id} onChange={(event) => setResourceId(event.target.value)}>
              {resources.map((item) => <option key={item.id} value={item.id}>{`${item.app[locale]} · ${item.name[locale]}`}</option>)}
            </Select>
          </label>
          <label className="grid gap-1 text-xs text-ink-2">
            {copy.explainAction}
            <Select value={current} onChange={(event) => setAction(event.target.value as ActionId)}>
              {resource?.actions.map((item) => <option key={item} value={item}>{acl.actions[item]}</option>)}
            </Select>
          </label>
        </div>
        <p aria-live="polite" data-testid="explain" className="text-sm text-ink">
          {resource ? explainSentence(explain(user, roles, resource.id, current), roles, groups, acl, locale) : null}
        </p>
      </div>
    </section>
  );
}
