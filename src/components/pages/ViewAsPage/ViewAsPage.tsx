import { Eye, Lock } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { Button, Icon, Text } from "@/components/atoms";
import { Alert, Dialog, EmptyState, FormField, Skeleton, ViewAsBanner } from "@/components/molecules";
import { DataTable, type DataTableColumn } from "@/components/organisms/DataTable/DataTable";
import { useCopy, useLocale } from "@/docs/locale";
import type { AccessRole, QuotivaClient, SiteUser, ViewAsSession } from "@/fixtures/access-types";
import { AccessFrame } from "../access/AccessFrame";
import { ACCESS_COPY, DataState, roleNames } from "../access/shared";
import { all, useApi, useSend, type Loadable } from "../access/useApi";

export type ViewAsPageProps = {
  /** The user to view as. */
  userId: string;
  /** Back to the user's detail when the session ends or the dialog is cancelled. */
  onExit?: () => void;
  /** Starts already viewing, with this reason (story state). */
  defaultReason?: string;
  /** The clock of the banner (stories and tests). */
  now?: () => number;
};

const COPY = {
  es: {
    title: (name: string) => `Ver como ${name}`, description: "Comprueba qué ve una persona sin entrar en su cuenta.",
    dialogTitle: (name: string) => `Ver como ${name}`,
    dialogBody: "Verás el espacio exactamente con sus permisos, en solo lectura, durante 30 minutos como máximo. No verás contraseñas, tokens ni el historial del agente. Cada lectura queda en la auditoría.",
    reason: "Motivo", reasonHint: "Obligatorio. Por ejemplo, el número de ticket de soporte.", reasonError: "Escribe el motivo.", start: "Empezar a ver como", startError: "No se pudo empezar. Reintenta.",
    banner: (name: string, role: string) => `Viendo como ${name}${role ? ` (${role})` : ""} · solo lectura`, remaining: (n: number) => `quedan ${n} min`, exit: "Salir",
    readOnly: "Solo lectura: mientras ves como otra persona no puedes cambiar nada.",
    clients: "Clientes de Quotiva", clientsTable: (name: string) => `Clientes de Quotiva que ve ${name}`, name: "Cliente", city: "Ciudad", owner: "Responsable",
    count: (n: number, name: string) => `${name} ve ${n} clientes.`, noClients: (name: string) => `${name} no ve ningún cliente`, noClientsBody: "Sus roles no le dan acceso a clientes de Quotiva.",
    loading: "Cargando", error: "No se pudo cargar", ended: "La sesión de «ver como» terminó.", waiting: "Indica el motivo para empezar.",
  },
  en: {
    title: (name: string) => `View as ${name}`, description: "Check what a person sees without entering their account.",
    dialogTitle: (name: string) => `View as ${name}`,
    dialogBody: "You will see the workspace exactly with their permissions, read-only, for 30 minutes at most. You will not see passwords, tokens or the agent history. Every read is recorded in the audit.",
    reason: "Reason", reasonHint: "Required. For example, the support ticket number.", reasonError: "Enter the reason.", start: "Start viewing as", startError: "Could not start. Try again.",
    banner: (name: string, role: string) => `Viewing as ${name}${role ? ` (${role})` : ""} · read-only`, remaining: (n: number) => `${n} min left`, exit: "Exit",
    readOnly: "Read-only: while you view as someone else you cannot change anything.",
    clients: "Quotiva clients", clientsTable: (name: string) => `Quotiva clients ${name} sees`, name: "Client", city: "City", owner: "Owner",
    count: (n: number, name: string) => `${name} sees ${n} clients.`, noClients: (name: string) => `${name} sees no clients`, noClientsBody: "Their roles give no access to Quotiva clients.",
    loading: "Loading", error: "Could not load", ended: "The view-as session ended.", waiting: "Give the reason to start.",
  },
};

/** F3 View as: the reason dialog, then the read-only workspace of that user (banner with timer and Exit) over the Quotiva clients they see. */
export function ViewAsPage({ userId, onExit, defaultReason, now }: ViewAsPageProps) {
  const locale = useLocale();
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const send = useSend();
  const people = all<[SiteUser[], AccessRole[]]>(useApi<SiteUser[]>("/api/v1/users"), useApi<AccessRole[]>("/api/v1/roles"));
  const user = people.status === "data" ? people.data[0].find((item) => item.id === userId) : undefined;
  const roleText = user && people.status === "data" ? roleNames(user.roles, people.data[1], locale).join(", ").toLowerCase() : "";
  const [session, setSession] = useState<ViewAsSession | null>(null);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = useCallback(
    async (reason: string) => {
      try {
        setSession(await send<ViewAsSession>("POST", "/api/v1/view-as", { userId, reason }));
        setFailed(false);
      } catch {
        setFailed(true);
      }
    },
    [send, userId],
  );
  // A story may start already viewing: the same POST, answered in a callback.
  useEffect(() => {
    if (!defaultReason) return;
    let live = true;
    send<ViewAsSession>("POST", "/api/v1/view-as", { userId, reason: defaultReason })
      .then((next) => live && setSession(next))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [defaultReason, send, userId]);
  const exit = useCallback(() => {
    setSession(null);
    setEnded(true);
    onExit?.();
  }, [onExit]);

  return (
    <AccessFrame
      section="users"
      title={text.title(user?.name ?? "…")}
      description={text.description}
      banner={session && user ? <ViewAsBanner message={text.banner(user.name, roleText)} expiresAt={session.expiresAt} remaining={text.remaining} exitLabel={text.exit} onExit={exit} onExpire={exit} now={now} /> : undefined}
    >
      {() => (
        <DataState state={people} loading={text.loading} error={{ title: text.error, body: common.errorBody }}>
          {() =>
            !user ? (
              <Alert tone="bad" title={text.error}>{common.errorBody}</Alert>
            ) : session ? (
              <ViewedClients user={user} />
            ) : (
              <>
                {ended ? <Alert tone="ok" title={text.ended} /> : <Text tone="muted">{text.waiting}</Text>}
                {failed && <Alert tone="bad" title={text.startError} />}
                {!ended && !defaultReason && <ReasonDialog name={user.name} onStart={start} onCancel={exit} />}
              </>
            )
          }
        </DataState>
      )}
    </AccessFrame>
  );
}

function ReasonDialog({ name, onStart, onCancel }: { name: string; onStart: (reason: string) => Promise<void>; onCancel: () => void }) {
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const error = tried && !reason.trim() ? text.reasonError : undefined;
  return (
    <Dialog
      open
      onClose={onCancel}
      title={text.dialogTitle(name)}
      description={text.dialogBody}
      closeLabel={common.close}
      footer={
        <>
          <Button onClick={onCancel}>{common.cancel}</Button>
          <Button variant="primary" type="submit" form="view-as">
            <Icon icon={Eye} />
            {text.start}
          </Button>
        </>
      }
    >
      <form
        id="view-as"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (reason.trim()) void onStart(reason.trim());
        }}
      >
        <FormField label={text.reason} hint={text.reasonHint} error={error} required>
          {(field) => (
            <textarea
              {...field}
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="w-full rounded-md bg-field px-2.5 py-1.5 text-base text-ink shadow-ring aria-invalid:outline-2 aria-invalid:outline-bad"
            />
          )}
        </FormField>
      </form>
    </Dialog>
  );
}

/** The Quotiva clients exactly as `user` sees them (`X-View-As`), read-only: no actions, no selection. */
function ViewedClients({ user }: { user: SiteUser }) {
  const text = useCopy(COPY);
  const common = useCopy(ACCESS_COPY);
  const locale = useLocale();
  const headingId = useId();
  const [state, setState] = useState<{ user: string; clients: Loadable<QuotivaClient[]> }>({ user: "", clients: { status: "loading" } });
  useEffect(() => {
    let live = true;
    fetch("/api/v1/apps/quotiva/clients", { headers: { "accept-language": locale, "x-view-as": user.id } })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((body) => live && setState({ user: user.id, clients: { status: "data", data: body.data } }))
      .catch(() => live && setState({ user: user.id, clients: { status: "error" } }));
    return () => {
      live = false;
    };
  }, [user.id, locale]);
  const clients: Loadable<QuotivaClient[]> = state.user === user.id ? state.clients : { status: "loading" };
  const columns: DataTableColumn<QuotivaClient>[] = [
    { id: "name", header: text.name, sortValue: (client) => client.name, cell: (client) => <span className="font-medium text-ink">{client.name}</span> },
    { id: "city", header: text.city, sortValue: (client) => client.city, cell: (client) => client.city },
  ];
  return (
    <section aria-labelledby={headingId} className="grid gap-3">
      <Alert tone="info" title={text.readOnly} />
      <h2 id={headingId} className="text-lg font-semibold text-ink">{text.clients}</h2>
      {clients.status === "loading" && <Skeleton label={text.loading} lines={4} />}
      {clients.status === "error" && <Alert tone="bad" title={text.error}>{common.errorBody}</Alert>}
      {clients.status === "data" && (
        <>
          <Text size="sm" tone="muted" aria-live="polite">{text.count(clients.data.length, user.name)}</Text>
          <DataTable
            label={text.clientsTable(user.name)}
            columns={columns}
            rows={clients.data}
            rowId={(client) => client.id}
            rowLabel={(client) => client.name}
            copy={common.table}
            defaultSort={{ columnId: "name", direction: "asc" }}
            empty={<EmptyState icon={Lock} title={text.noClients(user.name)} description={text.noClientsBody} headingLevel={3} />}
          />
        </>
      )}
    </section>
  );
}
