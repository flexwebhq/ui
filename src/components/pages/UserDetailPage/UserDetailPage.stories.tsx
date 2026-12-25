import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, emptyParameters, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { UserDetailPage } from "./UserDetailPage";

const meta = {
  title: "05 Pages/Users and access/User detail",
  component: UserDetailPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { userId: "usr_carla", onViewAs: fn(), onBack: fn() },
  argTypes: { userId: { control: "select", options: ["usr_ana", "usr_bruno", "usr_carla", "usr_diego", "usr_elena", "usr_fernando", "usr_gabriela", "usr_hugo"] } },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **User detail**: identity (a phone may be shared between accounts), roles and group assignment saved with `PATCH /api/v1/users/:id`, linked login methods and the optional 2FA, the **effective permissions** of all roles together with an \"explain\" sentence, the audit tail and the **View as** button.",
          "- Effective permissions follow the roles being edited before saving: union of roles, explicit deny wins, closed by default, `require_rule` without scope grants nothing, external users never get core permissions. What you see here is what is applied.",
          "- External users can only hold external roles; suspended users cannot be viewed as.",
          "- Try Gabriela (Salesperson + No exports: the deny wins on export), Elena (external) or Fernando (no roles).",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof UserDetailPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const DenyWins: Story = { args: { userId: "usr_gabriela" }, decorators: [inViewport("desktop")] };
export const ExternalUser: Story = { args: { userId: "usr_elena" }, decorators: [inViewport("desktop")] };
export const WithoutRoles: Story = { name: "Empty (no roles)", args: { userId: "usr_fernando" }, decorators: [inViewport("desktop")], parameters: emptyParameters };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (salesperson)", decorators: [inViewport("desktop")], parameters: asRole("salesperson") };
