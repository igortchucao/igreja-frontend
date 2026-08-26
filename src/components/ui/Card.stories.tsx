import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card, CardTitle, CardDescription } from "./Card";
import { Button } from "./Button";

const meta: Meta<typeof Card> = {
  title: "UI/Card",
  component: Card,
};
export default meta;

type Story = StoryObj<typeof Card>;

export const Basic: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardTitle>Solicitação de membresia</CardTitle>
      <CardDescription>Envie uma solicitação para a diretoria confirmar sua membresia.</CardDescription>
      <div className="mt-6">
        <Button>Enviar solicitação</Button>
      </div>
    </Card>
  ),
};
