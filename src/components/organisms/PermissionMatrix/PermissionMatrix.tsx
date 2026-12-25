import { Ban, Check, TriangleAlert } from "lucide-react";
import { useState } from "react";
import type { ActionId, Grant, NamedScopeId, RecordGroup, Resource, Scope } from "@/fixtures/access-types";
import type { RoleIssue } from "@/fixtures/acl";
import type { Locale } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Badge } from "../../atoms/Badge/Badge";
import { Checkbox } from "../../atoms/Checkbox/Checkbox";
import { Text } from "../../atoms/Text/Text";
import { ConfirmDialog } from "../../molecules/ConfirmDialog/ConfirmDialog";
import { ScopeSelect, type ScopeSelectProps } from "../../molecules/ScopeSelect/ScopeSelect";

export type CellState = "none" | "allow" | "deny";

export type PermissionMatrixCopy = {
  label: string;
  resource: string;
  scope: string;
  actions: Record<ActionId, string>;
  state: Record<CellState, string>;
  /** Accessible name of a cell, for example "Clients · Export: Allowed". */
  cellLabel: (resource: string, action: string, state: string) => string;
  notAvailable: string;
  scopeCopy: ScopeSelectProps["copy"];
  named: Record<NamedScopeId, string>;
  scopeLabel: (resource: string) => string;
  scopeRequired: string;
  externalCore: string;
  broad: string;
  highRisk: string;
  confirmTitle: (resource: string, action: string) => string;
  confirmBody: string;
  confirm: string;
  cancel: string;
  fieldGroups: string;
  fieldGroupHint: (fields: string) => string;
  /** How a cell works: click to cycle none → allow → deny. */
  legend: string;
};

export type PermissionMatrixProps = {
  resources: Resource[];
  /** Column order. */
  actions: ActionId[];
  grants: Grant[];
  onGrantsChange: (grants: Grant[]) => void;
  groups: RecordGroup[];
  fieldGroups: string[];
  onFieldGroupsChange: (ids: string[]) => void;
  /** External roles: core rows are locked. */
  external?: boolean;
  issues?: RoleIssue[];
  readOnly?: boolean;
  locale: Locale;
  copy: PermissionMatrixCopy;
  className?: string;
};

const NEXT: Record<CellState, CellState> = { none: "allow", allow: "deny", deny: "none" };

/** Sets one action of one resource, keeping the scope; a grant left without actions is dropped. */
export function setCell(grants: readonly Grant[], resource: string, action: ActionId, state: CellState): Grant[] {
  const known = grants.find((grant) => grant.resource === resource);
  const actions = { ...known?.actions };
  if (state === "none") delete actions[action];
  else actions[action] = state;
  const next: Grant = { ...known, resource, actions };
  const rest = grants.filter((grant) => grant.resource !== resource);
  if (Object.keys(actions).length === 0) return rest;
  return known ? grants.map((grant) => (grant.resource === resource ? next : grant)) : [...grants, next];
}

function setScope(grants: readonly Grant[], resource: string, scope: Scope | null): Grant[] {
  const known = grants.find((grant) => grant.resource === resource);
  const { scope: _drop, ...base } = known ?? { resource, actions: {} };
  void _drop;
  const next: Grant = scope ? { ...base, scope } : base;
  return known ? grants.map((grant) => (grant.resource === resource ? next : grant)) : [...grants, next];
}

/**
 * The permission matrix of one role: resources (rows) × actions (columns), a scope per row, and the sensitive field
 * groups. Each cell cycles none → allow → deny; an explicit deny is visible and always wins. Granting a `risk: high`
 * action asks for confirmation. The first column stays put while the matrix scrolls sideways on mobile.
 */
export function PermissionMatrix({ resources, actions, grants, onGrantsChange, groups, fieldGroups, onFieldGroupsChange, external = false, issues = [], readOnly = false, locale, copy, className }: PermissionMatrixProps) {
  const [pending, setPending] = useState<{ resource: Resource; action: ActionId } | null>(null);
  const stateOf = (resource: string, action: ActionId): CellState => grants.find((grant) => grant.resource === resource)?.actions[action] ?? "none";
  const allFieldGroups = resources.flatMap((resource) => resource.fieldGroups ?? []);

  const cycle = (resource: Resource, action: ActionId) => {
    const next = NEXT[stateOf(resource.id, action)];
    if (next === "allow" && resource.highRisk?.includes(action)) setPending({ resource, action });
    else onGrantsChange(setCell(grants, resource.id, action, next));
  };

  return (
    <div data-slot="permission-matrix" className={cn("grid gap-4", className)}>
      <Text size="sm" tone="muted">{copy.legend}</Text>
      <div role="region" aria-label={copy.label} tabIndex={0} className="overflow-x-auto rounded-md bg-surface shadow-ring">
        <table aria-label={copy.label} className="w-full min-w-[46rem] border-collapse text-sm text-ink">
          <thead>
            <tr className="border-b border-line bg-inset text-left text-xs text-ink-2">
              <th scope="col" className="sticky left-0 z-10 min-w-40 bg-inset px-3 py-2 font-medium">{copy.resource}</th>
              {actions.map((action) => <th key={action} scope="col" className="px-1 py-2 text-center font-medium whitespace-nowrap">{copy.actions[action]}</th>)}
              <th scope="col" className="min-w-44 px-3 py-2 font-medium">{copy.scope}</th>
            </tr>
          </thead>
          <tbody>
            {resources.map((resource) => {
              const locked = readOnly || (external && Boolean(resource.core));
              const grant = grants.find((item) => item.resource === resource.id);
              const allowed = Object.values(grant?.actions ?? {}).includes("allow");
              const rowIssues = issues.filter((issue) => issue.resource === resource.id);
              const name = resource.name[locale];
              return (
                <tr key={resource.id} data-resource={resource.id} className="border-b border-line last:border-0">
                  <th scope="row" className="sticky left-0 z-10 bg-surface px-3 py-2 text-left align-top font-medium">
                    {name}
                    <span className="block text-xs font-normal text-ink-2">{resource.app[locale]}</span>
                    {external && resource.core && <span className="block text-xs font-normal text-ink-2">{copy.externalCore}</span>}
                    {rowIssues.map((issue) => (
                      <Badge key={issue.code} tone={issue.level === "error" ? "bad" : "neutral"} className="mt-1">
                        {issue.level === "warning" && <TriangleAlert aria-hidden className="size-3" />}
                        {issue.code === "requires-rule" ? copy.scopeRequired : issue.code === "external-core" ? copy.externalCore : copy.broad}
                      </Badge>
                    ))}
                  </th>
                  {actions.map((action) => {
                    if (!resource.actions.includes(action))
                      return (
                        <td key={action} className="px-1 py-2 text-center text-ink-2">
                          <span aria-hidden>—</span>
                          <span className="sr-only">{copy.notAvailable}</span>
                        </td>
                      );
                    const state = stateOf(resource.id, action);
                    const risky = resource.highRisk?.includes(action);
                    return (
                      <td key={action} className="px-1 py-1 text-center">
                        <button
                          type="button"
                          data-state={state}
                          aria-label={copy.cellLabel(name, copy.actions[action], state === "none" ? copy.state.none : copy.state[state]) + (risky ? ` (${copy.highRisk})` : "")}
                          disabled={locked}
                          onClick={() => cycle(resource, action)}
                          className={cn(
                            "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-md shadow-ring transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                            state === "allow" && "bg-ok-bg text-ok",
                            state === "deny" && "bg-bad-bg text-bad",
                            state === "none" && "bg-field text-ink-2 hover:bg-hover-2",
                          )}
                        >
                          {state === "allow" && <Check aria-hidden className="size-4" />}
                          {state === "deny" && <Ban aria-hidden className="size-4" />}
                          {state === "none" && <span aria-hidden className="size-1 rounded-full bg-ink-2" />}
                          {risky && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-bad" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 align-top">
                    {resource.scopes.length === 0 ? (
                      <span className="text-ink-2">—</span>
                    ) : (
                      <ScopeSelect
                        label={copy.scopeLabel(name)}
                        value={grant?.scope ?? null}
                        onChange={(scope) => onGrantsChange(setScope(grants, resource.id, scope))}
                        named={resource.scopes.map((id) => ({ id, label: copy.named[id] }))}
                        groups={groups.filter((group) => group.resource === resource.id).map((group) => ({ id: group.id, label: group.name[locale] }))}
                        copy={copy.scopeCopy}
                        required={Boolean(resource.requireRule) && allowed}
                        disabled={locked}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {allFieldGroups.length > 0 && (
        <fieldset disabled={readOnly} className="grid gap-2">
          <legend className="mb-1 text-sm font-medium text-ink">{copy.fieldGroups}</legend>
          {allFieldGroups.map((group) => (
            <label key={group.id} className="flex items-start gap-2 text-sm text-ink">
              <Checkbox
                className="mt-0.5"
                checked={fieldGroups.includes(group.id)}
                onChange={() => onFieldGroupsChange(fieldGroups.includes(group.id) ? fieldGroups.filter((id) => id !== group.id) : [...fieldGroups, group.id])}
              />
              <span className="grid">
                {group.name[locale]}
                <span className="text-xs text-ink-2">{copy.fieldGroupHint(group.fields[locale])}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <ConfirmDialog
        open={pending !== null}
        tone="destructive"
        title={pending ? copy.confirmTitle(pending.resource.name[locale], copy.actions[pending.action]) : ""}
        description={copy.confirmBody}
        confirmLabel={copy.confirm}
        cancelLabel={copy.cancel}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) onGrantsChange(setCell(grants, pending.resource.id, pending.action, "allow"));
          setPending(null);
        }}
      />
    </div>
  );
}
