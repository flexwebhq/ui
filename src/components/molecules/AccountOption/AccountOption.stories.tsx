import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import { sessionFor, type RoleId } from "@/fixtures";
import { Text } from "../../atoms/Text/Text";
import { AccountOption } from "./AccountOption";

const SHARED_PHONE: RoleId[] = ["salesperson", "manager", "external-client"];

function List({ disabled = false }: { disabled?: boolean }) {
  const locale = useLocale();
  const selected = useCopy({ es: "Elegiste", en: "You chose" });
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <div className="grid w-80 gap-3">
      <ul className="grid gap-2">
        {SHARED_PHONE.map((role) => {
          const { user } = sessionFor(role);
          return (
            <li key={user.id}>
              <AccountOption name={user.name} detail={ROLE_NAMES[role][locale]} disabled={disabled} onSelect={() => setChoice(user.name)} />
            </li>
          );
        })}
      </ul>
      {choice && (
        <Text role="status" size="sm" tone="muted">
          {selected}: {choice}
        </Text>
      )}
    </div>
  );
}

const meta = {
  title: "02 Molecules/AccountOption",
  component: List,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "One account in the account selector, shown after a phone number is verified and several accounts share it (a phone is never unique). The whole row is one button named by the person and what tells the accounts apart (role, site or a masked email). Put the options in a list.",
      },
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
