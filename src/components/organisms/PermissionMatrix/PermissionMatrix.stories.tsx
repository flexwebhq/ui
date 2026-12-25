import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { RECORD_GROUPS, RESOURCES, roleById } from "@/fixtures/access";
import { roleIssues } from "@/fixtures/acl";
import { PERMISSION_MATRIX_COPY } from "./demoCopy";
import { PermissionMatrix } from "./PermissionMatrix";

const ACTIONS = ["view", "create", "edit", "delete", "export", "approve", "view_as"] as const;

function Demo({ roleId = "salesperson", readOnly = false }: { roleId?: string; readOnly?: boolean }) {
  const locale = useLocale();
  const copy = useCopy(PERMISSION_MATRIX_COPY);
  const role = roleById(roleId);
  const [grants, setGrants] = useState(role.grants);
  const [fields, setFields] = useState(role.fieldGroups);
  return (
    <PermissionMatrix
      className="p-4"
      resources={RESOURCES}
      actions={[...ACTIONS]}
      grants={grants}
      onGrantsChange={setGrants}
      groups={RECORD_GROUPS}
      fieldGroups={fields}
      onFieldGroupsChange={setFields}
      external={role.external}
      issues={roleIssues({ ...role, grants }, RESOURCES)}
      readOnly={readOnly}
      locale={locale}
      copy={copy}
    />
  );
}

const meta = {
  title: "03 Organisms/PermissionMatrix",
  component: Demo,
  tags: ["autodocs"],
  argTypes: { roleId: { control: "select", options: ["site-admin", "editor", "salesperson", "manager", "no-exports", "external-client"] } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "The permission matrix of one flat role (Vendure style): resources in rows, actions in columns (view, create, edit, delete, export, approve and app-specific ones such as \"view as\"), a **scope dropdown** per row and the **sensitive field groups** as one checkbox each.",
          "- A cell cycles none → allow → deny (a button named \"Clients · Export: Allowed\"); an explicit deny is red and always wins over other roles. Actions a resource lacks show \"—\".",
          "- Granting a `risk: high` action (red dot) opens a confirmation. A `require_rule` resource with an allow but no scope is flagged; external roles never get core rows; broad grants (all records, core resources) carry a warning.",
          "- The first column is sticky: on mobile the matrix scrolls sideways and the resource stays visible.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Salesperson: Story = {};
export const Manager: Story = { args: { roleId: "manager" } };
export const WithDeny: Story = { args: { roleId: "no-exports" } };
export const BroadRole: Story = { args: { roleId: "site-admin" } };
export const ExternalRole: Story = { args: { roleId: "external-client" } };
export const ReadOnly: Story = { args: { roleId: "manager", readOnly: true } };
export const Mobile: Story = { args: { roleId: "manager" }, decorators: [inViewport("mobile")] };
