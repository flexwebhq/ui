import type { Meta, StoryObj } from "@storybook/react-vite";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, emptyParameters, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { AuditPage } from "./AuditPage";

const meta = {
  title: "05 Pages/Users and access/Audit",
  component: AuditPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **Audit**: who changed what and when, as a filterable table (search, category, who) sorted newest first, with the entry detail in a side sheet (reason, before → after, machine code) and the **retention** note: permissions and support 2 years, actions 1 year, denials and conversations 90 days; each person sees their own entries.",
          "- States: data, empty, loading, error and no permission; three viewports.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof AuditPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const EntryDetail: Story = { args: { defaultEntryId: "aud_5" }, decorators: [inViewport("desktop")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Empty: Story = { decorators: [inViewport("desktop")], parameters: emptyParameters };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (editor)", decorators: [inViewport("desktop")], parameters: asRole("editor") };
