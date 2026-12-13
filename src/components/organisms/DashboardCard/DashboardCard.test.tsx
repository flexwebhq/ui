import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardCard, type DashboardCardCopy } from "./DashboardCard";

const copy: DashboardCardCopy = {
  loading: "Loading the card",
  errorTitle: "Could not load this card",
  retry: "Retry",
  forbiddenTitle: "No access to this data",
  forbiddenDescription: "Your role cannot see it.",
};

describe("DashboardCard", () => {
  it("is a section named by its title, with the contributing app and its content", () => {
    render(
      <DashboardCard appName="Quotes" appIcon="calculator" title="My quotes" status="ready" copy={copy}>
        <p>Q-1042</p>
      </DashboardCard>,
    );
    expect(screen.getByRole("region", { name: "My quotes" })).toBeTruthy();
    expect(screen.getByText("Quotes")).toBeTruthy();
    expect(screen.getByText("Q-1042")).toBeTruthy();
  });

  it("shows a skeleton while loading, not the content", () => {
    render(
      <DashboardCard appName="Quotes" title="My quotes" status="loading" copy={copy}>
        <p>Q-1042</p>
      </DashboardCard>,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading the card");
    expect(screen.queryByText("Q-1042")).toBeNull();
  });

  it("shows an error with a retry button", () => {
    let retries = 0;
    render(<DashboardCard appName="Quotes" title="My quotes" status="error" copy={copy} onRetry={() => retries++} />);
    expect(screen.getByRole("alert").textContent).toContain("Could not load this card");
    screen.getByRole("button", { name: "Retry" }).click();
    expect(retries).toBe(1);
  });

  it("degrades on 403: the card stays, its data does not", () => {
    render(
      <DashboardCard appName="CRM" title="Deals" status="forbidden" copy={copy}>
        <p>Secret deal</p>
      </DashboardCard>,
    );
    expect(screen.getByRole("region", { name: "Deals" })).toBeTruthy();
    expect(screen.getByText("No access to this data")).toBeTruthy();
    expect(screen.queryByText("Secret deal")).toBeNull();
  });
});
