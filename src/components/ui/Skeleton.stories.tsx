import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton, CardSkeleton } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "UI/Skeleton",
  component: Skeleton,
};
export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Line: Story = { args: { className: "h-4 w-48" } };

export const CardLoading: StoryObj = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  ),
};
