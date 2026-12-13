import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopBar, type TopBarCopy } from "./TopBar";

const copy: TopBarCopy = { search: "Search", userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" };
const user = { id: "u", name: "Ana Martínez", email: "ana@example.com", avatarUrl: null };

describe("TopBar", () => {
  it("shows the site name, search and actions", () => {
    render(<TopBar siteName="ICYP" user={user} copy={copy} actions={<button>Help</button>} />);
    expect(screen.getByText("ICYP")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Search" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Help" })).toBeTruthy();
  });

  it("toggles the user menu with aria-expanded", () => {
    render(<TopBar siteName="ICYP" user={user} detail="Site admin" copy={copy} />);
    const trigger = screen.getByRole("button", { name: /Ana Martínez/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-haspopup")).toBeNull();
    expect(screen.queryByText("Sign out")).toBeNull();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(screen.getByRole("list", { name: "User menu" }).id);
    expect(screen.getByText("Profile")).toBeTruthy();
    expect(screen.getByText("Preferences")).toBeTruthy();
    expect(screen.getByText("Sign out")).toBeTruthy();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes the menu with Escape", () => {
    render(<TopBar siteName="ICYP" user={user} copy={copy} defaultOpen />);
    expect(screen.getByText("Sign out")).toBeTruthy();
    fireEvent.keyDown(screen.getByText("Sign out"), { key: "Escape" });
    expect(screen.queryByText("Sign out")).toBeNull();
  });
});
