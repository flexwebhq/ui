import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS, DEMO_CODE, DEMO_PASSWORD, authHandlers, fixtureHandlers, sessionFor } from "@/fixtures";
import { expect, userEvent, within } from "storybook/test";
import { toRole } from "@/docs/role";
import { SignInFlow } from "./SignInFlow";

const meta = {
  title: "05 Pages/Auth/Sign-in flow",
  component: SignInFlow,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 end to end against the API, answered by MSW from typed fixtures: `POST /api/v1/auth/login`, `POST /api/v1/auth/second-factor`, then `GET /api/v1/session` and the landing page. The `play` signs in as the user of the Role toolbar (password `flexweb-demo`, code `123456`) and lands on Inicio, a placeholder until the Workspace shell template (#7) exists. The same `play` runs in CI (Vitest, portable stories). Try a wrong password or code by hand: the login error never says which part was wrong.",
      },
    },
  },
} satisfies Meta<typeof SignInFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Flow: Story = {
  parameters: { msw: { handlers: { fixtures: fixtureHandlers, auth: authHandlers } } },
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);
    const { user } = sessionFor(toRole(globals.role));
    await userEvent.type(await canvas.findByLabelText(/^(Email o usuario|Email or username)/), user.email);
    await userEvent.type(canvas.getByLabelText(/^(Contraseña|Password)/), DEMO_PASSWORD);
    await userEvent.click(canvas.getByRole("button", { name: /^(Entrar|Sign in)$/ }));
    await userEvent.type(await canvas.findByLabelText(/^(Código de 6 dígitos|6-digit code)/), DEMO_CODE);
    await userEvent.click(canvas.getByRole("button", { name: /^(Verificar|Verify)$/ }));
    await expect(await canvas.findByRole("heading", { level: 1, name: /^(Inicio|Home)$/ })).toBeInTheDocument();
    await expect(canvas.getByText(new RegExp(user.name))).toBeInTheDocument();
  },
};

export const Mobile: Story = { ...Flow, decorators: [inViewport("mobile")] };
