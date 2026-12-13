import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuditEntry } from "./AuditEntry";

describe("AuditEntry", () => {
  it("shows who, what, when, category, reason and changes", () => {
    render(
      <ol>
        <AuditEntry
          actor="Ana"
          summary="changed a role"
          at="Dec 12"
          dateTime="2026-12-12T17:40:00Z"
          category={{ label: "ACL", tone: "accent" }}
          reason={{ label: "Reason", text: "Ticket 42" }}
          changes={[{ field: "Export", before: "—", after: "Team" }]}
          changesLabel="Changes"
        />
      </ol>,
    );
    const item = screen.getByRole("listitem");
    expect(item.textContent).toContain("Ana");
    expect(item.textContent).toContain("Reason: Ticket 42");
    expect(screen.getByText("Dec 12").getAttribute("datetime")).toBe("2026-12-12T17:40:00Z");
    expect(screen.getByRole("term").textContent).toBe("Export:");
    expect(screen.getByRole("definition").textContent).toContain("Team");
  });
});
