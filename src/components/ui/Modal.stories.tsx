import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";

const meta: Meta<typeof Modal> = {
  title: "UI/Modal",
  component: Modal,
};
export default meta;

export const Default: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir modal</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Notícia completa">
          <p className="text-sm text-foreground">
            Conteúdo expandido da notícia apareceria aqui. Feche no ESC, no X ou clicando fora.
          </p>
          <div className="mt-6 flex justify-end">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </div>
        </Modal>
      </>
    );
  },
};
