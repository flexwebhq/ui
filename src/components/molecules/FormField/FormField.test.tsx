import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "@/components/atoms";
import { FormField } from "./FormField";

describe("FormField", () => {
  it("labels the control and links the hint", () => {
    render(<FormField label="Email" hint="We never share it.">{(field) => <Input {...field} />}</FormField>);
    const input = screen.getByLabelText("Email");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("We never share it.").id);
  });

  it("marks the control invalid and links the error", () => {
    render(
      <FormField label="Email" hint="Hint" error="Required.">
        {(field) => <Input {...field} />}
      </FormField>,
    );
    const input = screen.getByLabelText("Email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const described = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(described).toContain(screen.getByText("Required.").id);
    expect(described).toContain(screen.getByText("Hint").id);
  });

  it("passes required to the control and marks the label", () => {
    render(<FormField label="Name" required requiredLabel="required">{(field) => <Input {...field} />}</FormField>);
    expect((screen.getByLabelText(/Name/) as HTMLInputElement).required).toBe(true);
  });
});
