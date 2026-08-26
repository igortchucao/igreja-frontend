import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "UI/Input",
  component: Input,
  args: { label: "E-mail", placeholder: "voce@email.com" },
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: "Nunca compartilhamos seu e-mail." } };
export const WithError: Story = { args: { error: "E-mail inválido.", value: "invalido" } };
export const Password: Story = { args: { label: "Senha", type: "password", placeholder: "" } };
