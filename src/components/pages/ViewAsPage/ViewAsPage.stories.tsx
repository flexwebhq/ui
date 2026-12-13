import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { ViewAsPage } from "./ViewAsPage";

const START = Date.parse("2026-12-13T10:00:00Z");
const viewing = { defaultReason: "Ticket 42", now: () => START };

const meta = {
  title: "05 Pages/Users and access/View as",
  component: ViewAsPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { userId: "usr_carla", onExit: fn() },
  argTypes: { userId: { control: "select", options: ["usr_carla", "usr_diego", "usr_fernando", "usr_gabriela", "usr_elena"] } },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **View as** (permission `usuarios.ver_como`): read-only only in v1. First a dialog asks for the mandatory **reason** and says what is hidden (passwords, tokens, agent history); then the workspace shows the user's view with the **banner** \"Viewing as Carla Gómez (salesperson) · read-only\", the minutes left (30 at most) and Exit. Every read is audited.",
          "- Over the Quotiva clients (`GET /api/v1/apps/quotiva/clients` with `X-View-As`): the **salesperson** sees only their own clients, the **manager** the clients of the team, a user without roles none.",
          "- The agent can never use \"view as\"; \"act as\" comes later.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof ViewAsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReasonDialog: Story = { decorators: [inViewport("desktop")] };
export const SalespersonOwnClients: Story = { name: "Salesperson: own clients", args: viewing, decorators: [inViewport("desktop")] };
export const ManagerTeamClients: Story = { name: "Manager: team clients", args: { ...viewing, userId: "usr_diego" }, decorators: [inViewport("desktop")] };
export const NoClients: Story = { name: "Empty (no roles)", args: { ...viewing, userId: "usr_fernando" }, decorators: [inViewport("desktop")] };
export const Tablet: Story = { args: viewing, decorators: [inViewport("tablet")] };
export const Mobile: Story = { args: viewing, decorators: [inViewport("mobile")] };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", args: viewing, decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (salesperson)", decorators: [inViewport("desktop")], parameters: asRole("salesperson") };
