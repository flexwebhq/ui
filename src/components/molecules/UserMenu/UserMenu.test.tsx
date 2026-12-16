import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UserMenu, type UserMenuCopy } from "./UserMenu";

const copy: UserMenuCopy = { userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" };
const user = { name: "Ana Martínez", avatarUrl: null };

describe("UserMenu", () => {
  it("toggles the list with aria-expanded and aria-controls", () => {
    render(<UserMenu user={user} detail="Site admin" copy={copy} />);
    const trigger = screen.getByRole("button", { name: /Ana Martínez/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Sign out")).toBeNull();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(screen.getByRole("list", { name: "User menu" }).id);
    expect(screen.getByRole("link", { name: "Profile" }).getAttribute("href")).toBe("/account/profile");
    expect(screen.getByRole("link", { name: "Preferences" })).toBeTruthy();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes with Escape", () => {
    render(<UserMenu user={user} copy={copy} defaultOpen />);
    fireEvent.keyDown(screen.getByText("Sign out"), { key: "Escape" });
    expect(screen.queryByText("Sign out")).toBeNull();
  });

  it("compact: avatar only, name and detail move into the list", () => {
    render(<UserMenu user={user} detail="Site admin" copy={copy} compact placement="beside" defaultOpen />);
    expect(screen.getByRole("img", { name: "Ana Martínez" })).toBeTruthy();
    expect(screen.getByText("Ana Martínez · Site admin")).toBeTruthy();
    expect(screen.getByRole("list", { name: "User menu" }).className).toContain("left-full");
  });
});
