import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import { ROLES } from "@/fixtures";
import { RoleBadge } from "./RoleBadge";

function Demo() {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap gap-2">
      {ROLES.map((role) => (
        <RoleBadge key={role} role={role} label={ROLE_NAMES[role][locale]} />
      ))}
    </div>
  );
}

const meta = {
  title: "02 Molecules/RoleBadge",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "The user's role on the home header and in user lists: its name plus an icon per role (site admin, editor, salesperson, manager, external client). The name carries the meaning; icon and tone only support it.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllRoles: Story = {};
