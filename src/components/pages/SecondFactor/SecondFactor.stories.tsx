import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS, DEMO_PHONE_HINT } from "@/fixtures";
import { SecondFactor } from "./SecondFactor";

const meta = {
  title: "05 Pages/Auth/Second factor",
  component: SecondFactor,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Second factor (optional per account): a code from the authenticator app, a passkey, and SMS only as the fallback. States: empty, loading (verifying), data (code entered), error (wrong code), rate limit, and no permission (the verification expired; sign in again). The SMS variant shows where the code was sent. Mobile, tablet and desktop.",
      },
    },
  },
} satisfies Meta<typeof SecondFactor>;

export default meta;
type Story = StoryObj<typeof meta>;

const phone = { phoneHint: DEMO_PHONE_HINT };

export const Empty: Story = { args: phone };
export const Data: Story = { args: { ...phone, defaultCode: "482913" } };
export const Loading: Story = { args: { ...phone, defaultCode: "482913", status: "submitting" } };
export const WrongCode: Story = { args: { ...phone, defaultCode: "482913", status: "invalid" } };
export const RateLimited: Story = { args: { ...phone, status: "rate-limited" } };
export const NoPermission: Story = { name: "No permission (expired)", args: { ...phone, status: "expired" } };
export const SmsFallback: Story = { name: "SMS fallback", args: { ...phone, method: "sms" } };
export const AuthenticatorOnly: Story = { args: { methods: ["authenticator"] } };
export const FlexwebBrand: Story = { args: { ...phone, brand: BRANDS.flexweb } };
export const Mobile: Story = { args: phone, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: phone, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: phone, decorators: [inViewport("desktop")] };
