import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, type Locale } from "@/docs/locale";
import { UserChip } from "./UserChip";

const COPY: Record<Locale, Record<"name" | "detail", string>> = {
  es: { name: "Ada Lovelace", detail: "Editora" },
  en: { name: "Ada Lovelace", detail: "Editor" },
};

// An inline SVG, so the story makes no network request.
const AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#888"/><circle cx="16" cy="12" r="6" fill="#ddd"/><rect x="6" y="21" width="20" height="11" rx="5" fill="#ddd"/></svg>',
  );

type DemoProps = { withDetail?: boolean; compact?: boolean; avatarUrl?: string };

function Demo({ withDetail, ...props }: DemoProps) {
  const copy = useCopy(COPY);
  return <UserChip name={copy.name} detail={withDetail ? copy.detail : undefined} {...props} />;
}

const meta = {
  title: "02 Molecules/UserChip",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A user's avatar with name and an optional secondary line (`detail`, for example the role). Without `avatarUrl` the avatar shows the initials from `initials(name)`: first letters of the first and last word, uppercase. `compact` shows only the avatar; the name stays as its accessible name.",
      },
    },
  },
  args: { withDetail: false, compact: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDetail: Story = { args: { withDetail: true } };
export const Compact: Story = { args: { compact: true } };
export const WithImage: Story = { args: { withDetail: true, avatarUrl: AVATAR } };
