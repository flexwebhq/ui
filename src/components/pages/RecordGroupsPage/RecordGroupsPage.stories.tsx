import type { Meta, StoryObj } from "@storybook/react-vite";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, emptyParameters, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { RecordGroupsPage } from "./RecordGroupsPage";

const meta = {
  title: "05 Pages/Users and access/Record groups",
  component: RecordGroupsPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **Record groups**: admin-defined sets of records of one resource of one app (Quotiva clients here), used as a row scope in the permission matrix (\"Group: North zone\").",
          "- Membership is **manual in v1**: the side sheet's member picker searches the records and shows the picked ones as chips. There are no free-form conditions.",
          "- *Create North zone* opens the sheet already filled in. States: data, empty, loading, error and no permission; three viewports.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof RecordGroupsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const CreateNorthZone: Story = { name: "Create North zone", args: { defaultCreate: { name: "Zona norte", members: ["cli_1", "cli_2", "cli_3", "cli_6"] } }, decorators: [inViewport("desktop")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Empty: Story = { decorators: [inViewport("desktop")], parameters: emptyParameters };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (salesperson)", decorators: [inViewport("desktop")], parameters: asRole("salesperson") };
