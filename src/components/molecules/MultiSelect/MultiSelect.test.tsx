import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect";

const options: MultiSelectOption[] = [
  { value: "carla", label: "Carla Gómez", description: "Monterrey" },
  { value: "diego", label: "Diego Herrera", description: "Saltillo" },
  { value: "elena", label: "Elena Ruiz", disabled: true },
];

function Demo({ initial = [] as string[] }) {
  const [value, setValue] = useState(initial);
  return <MultiSelect label="Members" options={options} value={value} onChange={setValue} search={{ label: "Search" }} noResults="Nothing" summary={(n) => `${n} selected`} removeLabel={(name) => `Remove ${name}`} />;
}

describe("MultiSelect", () => {
  it("is a labeled group of checkboxes that keeps the options order", () => {
    render(<Demo />);
    expect(screen.getByRole("group", { name: "Members" })).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /Diego/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Carla/ }));
    expect(screen.getByText("2 selected")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Remove/ }).map((button) => button.getAttribute("aria-label"))).toEqual(["Remove Carla Gómez", "Remove Diego Herrera"]);
  });

  it("filters ignoring accents and says when nothing matches", () => {
    render(<Demo />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "gomez" } });
    expect(screen.getAllByRole("checkbox").length).toBe(1);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "saltillo" } });
    expect(screen.getByRole("checkbox", { name: /Diego/ })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing")).toBeTruthy();
  });

  it("removes a chip and keeps disabled options untouchable", () => {
    render(<Demo initial={["carla"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Carla Gómez" }));
    expect((screen.getByRole("checkbox", { name: /Carla/ }) as HTMLInputElement).checked).toBe(false);
    expect((screen.getByRole("checkbox", { name: /Elena/ }) as HTMLInputElement).disabled).toBe(true);
  });
});

describe("MultiSelect scrolling", () => {
  it("lets the keyboard reach the scrollable list even when disabled", () => {
    render(<MultiSelect label="Roles" options={options} value={[]} onChange={() => {}} disabled />);
    expect(screen.getByRole("list", { name: "Roles" }).tabIndex).toBe(0);
  });
});

describe("MultiSelect disabled", () => {
  it("disables every option but keeps the list focusable", () => {
    render(<MultiSelect label="Roles" options={options} value={["carla"]} onChange={() => {}} disabled removeLabel={(name) => `Remove ${name}`} />);
    for (const box of screen.getAllByRole("checkbox")) expect((box as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Remove Carla Gómez" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("group", { name: "Roles" }).getAttribute("aria-disabled")).toBe("true");
  });
});
