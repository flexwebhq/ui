import type { NamedScopeId, Scope } from "@/fixtures/access-types";
import { Select } from "../../atoms/Select/Select";

export type ScopeSelectProps = {
  label: string;
  value: Scope | null;
  onChange: (scope: Scope | null) => void;
  /** The app's named scopes, for example Own, My team, All. */
  named: { id: NamedScopeId; label: string }[];
  /** Admin-defined record groups of the same resource. */
  groups: { id: string; label: string }[];
  copy: { none: string; namedGroup: string; groupsGroup: string; group: (name: string) => string };
  /** `require_rule`: invalid while no scope is chosen. */
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

const encode = (scope: Scope | null) => (scope ? `${scope.kind}:${scope.id}` : "");
const decode = (value: string): Scope | null => {
  const [kind, id] = value.split(":") as [string, string];
  if (kind === "named") return { kind, id: id as NamedScopeId };
  if (kind === "group") return { kind, id };
  return null;
};

/** The scope of a permission row: a named scope of the app or a record group ("Group: North zone"), as one native select. */
export function ScopeSelect({ label, value, onChange, named, groups, copy, required = false, disabled, className }: ScopeSelectProps) {
  return (
    <Select
      aria-label={label}
      value={encode(value)}
      onChange={(event) => onChange(decode(event.target.value))}
      invalid={required && !value}
      required={required}
      disabled={disabled}
      className={className}
    >
      <option value="">{copy.none}</option>
      <optgroup label={copy.namedGroup}>
        {named.map((scope) => <option key={scope.id} value={`named:${scope.id}`}>{scope.label}</option>)}
      </optgroup>
      {groups.length > 0 && (
        <optgroup label={copy.groupsGroup}>
          {groups.map((group) => <option key={group.id} value={`group:${group.id}`}>{copy.group(group.label)}</option>)}
        </optgroup>
      )}
    </Select>
  );
}
