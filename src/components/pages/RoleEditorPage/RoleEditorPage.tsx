import { ArrowLeft, Save } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Heading, Icon, Select, Text } from "@/components/atoms";
import { Alert } from "@/components/molecules";
import { PERMISSION_MATRIX_COPY } from "@/components/organisms/PermissionMatrix/demoCopy";
import { PermissionMatrix } from "@/components/organisms/PermissionMatrix/PermissionMatrix";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, RecordGroup, Resource, SiteUser } from "@/fixtures/access-types";
import { roleIssues } from "@/fixtures/acl";
import { AccessFrame } from "../access/AccessFrame";
import { ACTIONS, EffectivePermissions } from "../access/EffectivePermissions";
import { ACCESS_COPY, DataState } from "../access/shared";
import { all, useApi, useSend } from "../access/useApi";

export type RoleEditorPageProps = {
  roleId: string;
  onBack?: () => void;
};

const COPY = {
  es: {
    back: "Roles", loading: "Cargando el rol", error: "No se pudo cargar el rol", save: "Guardar rol", saved: "Rol guardado: ya se aplica a quienes lo tienen.", saveError: "No se pudo guardar el rol.",
    external: "Rol externo", internal: "Rol interno",
    errors: "Corrige esto antes de guardar", requiresRule: (names: string) => `${names}: necesita un alcance para conceder permisos.`, externalCore: (names: string) => `${names}: un rol externo nunca recibe permisos del núcleo.`,
    broadTitle: "Este rol es amplio", broadBody: (names: string) => `Concede todos los registros o permisos del núcleo en: ${names}. Revisa que sea lo que quieres.`,
    matrix: "Permisos", preview: "Vista previa", previewAs: "Ver la vista previa como", previewHint: "Sus otros roles también cuentan: los permisos se suman y una denegación gana.",
    effective: {
      title: "Permisos efectivos", description: "Lo que hará esta persona con el rol tal como lo estás editando.", table: "Permisos efectivos de la vista previa",
      resource: "Recurso", explain: "Explicar un permiso", explainResource: "Recurso", explainAction: "Acción", fieldGroups: "Campos sensibles visibles", noFieldGroups: "ninguno",
    },
    nobody: "Nadie tiene este rol todavía: la vista previa usa una persona de ejemplo.", example: "Persona de ejemplo",
  },
  en: {
    back: "Roles", loading: "Loading the role", error: "Could not load the role", save: "Save role", saved: "Role saved: it applies now to everyone who holds it.", saveError: "Could not save the role.",
    external: "External role", internal: "Internal role",
    errors: "Fix this before saving", requiresRule: (names: string) => `${names}: needs a scope to grant permissions.`, externalCore: (names: string) => `${names}: an external role never gets core permissions.`,
    broadTitle: "This is a broad role", broadBody: (names: string) => `It grants all records or core permissions on: ${names}. Check that this is what you want.`,
    matrix: "Permissions", preview: "Preview", previewAs: "Preview as", previewHint: "Their other roles count too: permissions add up and a deny wins.",
    effective: {
      title: "Effective permissions", description: "What this person will do with the role as you are editing it.", table: "Effective permissions of the preview",
      resource: "Resource", explain: "Explain a permission", explainResource: "Resource", explainAction: "Action", fieldGroups: "Visible sensitive fields", noFieldGroups: "none",
    },
    nobody: "Nobody holds this role yet: the preview uses an example person.", example: "Example person",
  },
};

/** F3 Permission editor: the matrix of one role, its warnings, and a live preview of a holder's effective permissions. */
export function RoleEditorPage({ roleId, onBack }: RoleEditorPageProps) {
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const locale = useLocale();
  const state = all<[AccessRole[], Resource[], RecordGroup[], SiteUser[]]>(
    useApi<AccessRole[]>("/api/v1/roles"),
    useApi<Resource[]>("/api/v1/resources"),
    useApi<RecordGroup[]>("/api/v1/record-groups"),
    useApi<SiteUser[]>("/api/v1/users"),
  );
  const role = state.status === "data" ? state.data[0].find((item) => item.id === roleId) : undefined;
  return (
    <AccessFrame
      section="roles"
      title={role?.name[locale] ?? text.back}
      description={role?.description[locale]}
      actions={
        onBack && (
          <Button variant="ghost" onClick={onBack}>
            <Icon icon={ArrowLeft} />
            {text.back}
          </Button>
        )
      }
    >
      {() => (
        <DataState state={state} loading={text.loading} error={{ title: text.error, body: common.errorBody }}>
          {([roles, resources, groups, users]) =>
            role ? <Editor key={role.id} role={role} roles={roles} resources={resources} groups={groups} users={users} /> : <Alert tone="bad" title={text.error}>{common.errorBody}</Alert>
          }
        </DataState>
      )}
    </AccessFrame>
  );
}

function Editor({ role, roles, resources, groups, users }: { role: AccessRole; roles: AccessRole[]; resources: Resource[]; groups: RecordGroup[]; users: SiteUser[] }) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const matrixCopy = useCopy(PERMISSION_MATRIX_COPY);
  const send = useSend();
  const [grants, setGrants] = useState(role.grants);
  const [fieldGroups, setFieldGroups] = useState(role.fieldGroups);
  const [notice, setNotice] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const holders = users.filter((user) => user.roles.includes(role.id));
  const example: SiteUser = { id: "usr_example", name: text.example, email: "", phone: null, status: "active", external: role.external, roles: [role.id], team: "north", logins: [], twoFactor: false, lastSeenAt: null };
  const [previewId, setPreviewId] = useState(holders[0]?.id ?? example.id);
  const preview = holders.find((user) => user.id === previewId) ?? example;

  const draft: AccessRole = { ...role, grants, fieldGroups };
  const issues = roleIssues(draft, resources);
  const names = (code: string) => issues.filter((issue) => issue.code === code).map((issue) => resources.find((item) => item.id === issue.resource)?.name[locale]).join(", ");
  const errors = issues.some((issue) => issue.level === "error");
  const dirty = JSON.stringify(grants) !== JSON.stringify(role.grants) || fieldGroups.join() !== role.fieldGroups.join();
  const previewRoles = preview.roles.map((id) => (id === role.id ? draft : roles.find((item) => item.id === id))).filter((item): item is AccessRole => Boolean(item));

  const save = async () => {
    try {
      await send<AccessRole>("PUT", `/api/v1/roles/${role.id}`, draft);
      setNotice({ tone: "ok", text: text.saved });
    } catch {
      setNotice({ tone: "bad", text: text.saveError });
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={role.external ? "accent" : "neutral"}>{role.external ? text.external : text.internal}</Badge>
        <Button variant="primary" className="ml-auto" onClick={save} disabled={!dirty || errors}>
          <Icon icon={Save} />
          {text.save}
        </Button>
      </div>
      {notice && <Alert tone={notice.tone} title={notice.text} onDismiss={() => setNotice(null)} dismissLabel={common.close} />}
      {errors && (
        <Alert tone="bad" title={text.errors}>
          {[names("requires-rule") && text.requiresRule(names("requires-rule")), names("external-core") && text.externalCore(names("external-core"))].filter(Boolean).join(" ")}
        </Alert>
      )}
      {!errors && names("broad") && <Alert tone="info" title={text.broadTitle}>{text.broadBody(names("broad"))}</Alert>}
      <section aria-labelledby="matrix" className="grid min-w-0 gap-3">
        <Heading level={2} size="lg" id="matrix">{text.matrix}</Heading>
        <PermissionMatrix
          resources={resources}
          actions={ACTIONS}
          grants={grants}
          onGrantsChange={setGrants}
          groups={groups}
          fieldGroups={fieldGroups}
          onFieldGroupsChange={setFieldGroups}
          external={role.external}
          issues={issues}
          locale={locale}
          copy={matrixCopy}
        />
      </section>
      <section aria-labelledby="preview" className="grid min-w-0 gap-3 rounded-md bg-canvas p-4 shadow-ring">
        <Heading level={2} size="lg" id="preview">{text.preview}</Heading>
        {holders.length > 0 ? (
          <label className="grid max-w-xs gap-1 text-sm font-medium text-ink">
            {text.previewAs}
            <Select value={preview.id} onChange={(event) => setPreviewId(event.target.value)}>
              {holders.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
            </Select>
          </label>
        ) : (
          <Text size="sm" tone="muted">{text.nobody}</Text>
        )}
        <Text size="sm" tone="muted">{text.previewHint}</Text>
        <EffectivePermissions user={preview} roles={previewRoles} resources={resources} groups={groups} initial={{ resource: "quotiva.clients", action: "export" }} copy={text.effective} />
      </section>
    </div>
  );
}
