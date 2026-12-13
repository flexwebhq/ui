import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccountOption } from "./AccountOption";

describe("AccountOption", () => {
  it("is one button named by the account and its detail", () => {
    const onSelect = vi.fn();
    render(<AccountOption name="Carla Gómez" detail="c•••@example.com" onSelect={onSelect} />);
    const button = screen.getByRole("button", { name: /Carla Gómez.*c•••@example.com/ });
    fireEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("shows initials when there is no avatar", () => {
    render(<AccountOption name="Carla Gómez" detail="Vendedor" onSelect={() => {}} />);
    expect(screen.getByText("CG")).toBeTruthy();
  });

  it("is disabled while another choice is loading", () => {
    render(<AccountOption name="Carla Gómez" detail="Vendedor" disabled onSelect={() => {}} />);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });
});
