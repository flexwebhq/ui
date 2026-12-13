import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ROLES } from "@/fixtures";
import { RoleBadge } from "./RoleBadge";

describe("RoleBadge", () => {
  it("shows the role name with its own icon for every role", () => {
    for (const role of ROLES) {
      const { unmount } = render(<RoleBadge role={role} label={`name of ${role}`} />);
      const badge = screen.getByText(`name of ${role}`).closest("[data-slot=badge]");
      expect(badge?.getAttribute("data-role")).toBe(role);
      expect(badge?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
      unmount();
    }
  });
});
