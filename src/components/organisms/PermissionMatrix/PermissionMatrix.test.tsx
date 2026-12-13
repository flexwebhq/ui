import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { RECORD_GROUPS, RESOURCES, roleById } from "@/fixtures/access";
import type { Grant } from "@/fixtures/access-types";
import { roleIssues } from "@/fixtures/acl";
import { PERMISSION_MATRIX_COPY } from "./demoCopy";
import { PermissionMatrix, setCell } from "./PermissionMatrix";

const ACTIONS = ["view", "create", "edit", "delete", "export", "approve", "view_as"] as const;

function Demo({ roleId = "salesperson", onGrants = vi.fn(), onFields = vi.fn(), external }: { roleId?: string; onGrants?: (grants: Grant[]) => void; onFields?: (ids: string[]) => void; external?: boolean }) {
  const role = roleById(roleId);
  const [grants, setGrants] = useState(role.grants);
  const [fields, setFields] = useState(role.fieldGroups);
  return (
    <PermissionMatrix
      resources={RESOURCES}
      actions={[...ACTIONS]}
      grants={grants}
      onGrantsChange={(next) => (setGrants(next), onGrants(next))}
      groups={RECORD_GROUPS}
      fieldGroups={fields}
      onFieldGroupsChange={(next) => (setFields(next), onFields(next))}
      external={external ?? role.external}
      issues={roleIssues({ ...role, grants }, RESOURCES)}
      locale="en"
      copy={PERMISSION_MATRIX_COPY.en}
    />
  );
}

const cell = (name: RegExp) => screen.getByRole("button", { name });

describe("PermissionMatrix", () => {
  it("cycles a cell none -> allow -> deny -> none", () => {
    const onGrants = vi.fn();
    render(<Demo onGrants={onGrants} />);
    fireEvent.click(cell(/^Clients · Delete: No permission/));
    // Delete is high risk: confirm first.
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Grant" }));
    expect(cell(/^Clients · Delete: Allowed/).dataset.state).toBe("allow");
    fireEvent.click(cell(/^Clients · Delete: Allowed/));
    expect(cell(/^Clients · Delete: Denied/).dataset.state).toBe("deny");
    fireEvent.click(cell(/^Clients · Delete: Denied/));
    expect(onGrants.mock.lastCall?.[0].find((grant: Grant) => grant.resource === "quotiva.clients").actions.delete).toBeUndefined();
  });

  it("asks before granting a high-risk action and keeps the cell on cancel", () => {
    render(<Demo />);
    fireEvent.click(cell(/^Quotes · Approve: No permission/));
    const dialog = screen.getByRole("alertdialog", { name: /Quotes · Approve/ });
    fireEvent.click(within(dialog).getAllByRole("button", { name: "Cancel" }).at(-1)!);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(cell(/^Quotes · Approve: No permission/)).toBeTruthy();
  });

  it("does not ask for an ordinary action", () => {
    render(<Demo />);
    fireEvent.click(cell(/^Pages · View: No permission/));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(cell(/^Pages · View: Allowed/)).toBeTruthy();
  });

  it("sets the scope of a row, including a record group, and flags a missing required scope", () => {
    const onGrants = vi.fn();
    render(<Demo onGrants={onGrants} />);
    const scope = screen.getByRole("combobox", { name: "Clients scope" });
    fireEvent.change(scope, { target: { value: "group:rg_key" } });
    expect(onGrants.mock.lastCall?.[0].find((grant: Grant) => grant.resource === "quotiva.clients").scope).toEqual({ kind: "group", id: "rg_key" });
    fireEvent.change(scope, { target: { value: "" } });
    expect(scope.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Needs a scope")).toBeTruthy();
  });

  it("locks core rows of an external role and shows no button for unavailable actions", () => {
    render(<Demo roleId="external-client" />);
    expect((cell(/^Users · View:/) as HTMLButtonElement).disabled).toBe(true);
    expect((cell(/^Quotes · View:/) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.queryByRole("button", { name: /^Audit · Delete/ })).toBeNull();
  });

  it("toggles a sensitive field group", () => {
    const onFields = vi.fn();
    render(<Demo onFields={onFields} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /Cost and margin/ }));
    expect(onFields).toHaveBeenCalledWith(["personal-data", "cost-margin"]);
  });

  it("drops a grant left without actions", () => {
    expect(setCell([{ resource: "x", actions: { view: "allow" } }], "x", "view", "none")).toEqual([]);
  });
});
