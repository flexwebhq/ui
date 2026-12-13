import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, emptyParameters, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { UsersPage } from "./UsersPage";

const meta = {
  title: "05 Pages/Users and access/Users",
  component: UsersPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { onOpenUser: fn() },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **Users** of the ICYP site, inside the #7 WorkspaceShell: search, filters by role, status and group, a sortable and paginated table with bulk suspend, the invite dialog (email plus one or more roles, which add up) and the pending invitations.",
          "- Data from MSW (`/api/v1/users`, `/roles`, `/teams`, `/invitations`); the invite posts to `/api/v1/invitations` and the new invitation joins the pending list.",
          "- **No permission**: only `users:manage` opens the page (site admins). An editor or a salesperson sees \"no permission\", never an empty list; the external client never gets this app at all.",
          "- States: data, empty, loading, error and no permission; desktop, tablet and mobile (the table scrolls sideways with the name column sticky).",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof UsersPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const InviteDialog: Story = { args: { defaultInviteOpen: true }, decorators: [inViewport("desktop")] };
export const Empty: Story = { decorators: [inViewport("desktop")], parameters: emptyParameters };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermissionSalesperson: Story = { name: "No permission (salesperson)", decorators: [inViewport("desktop")], parameters: asRole("salesperson") };
export const NoPermissionEditor: Story = { name: "No permission (editor)", decorators: [inViewport("mobile")], parameters: asRole("editor") };
