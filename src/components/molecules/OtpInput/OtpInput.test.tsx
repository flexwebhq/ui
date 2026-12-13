import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OtpInput } from "./OtpInput";

describe("OtpInput", () => {
  it("is one numeric one-time-code field of the given length", () => {
    render(<OtpInput aria-label="Code" length={6} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    expect(input.getAttribute("autocomplete")).toBe("one-time-code");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.maxLength).toBe(6);
  });

  it("keeps only digits, up to the length", () => {
    const onChange = vi.fn();
    render(<OtpInput aria-label="Code" length={6} onValueChange={onChange} />);
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "12a 34-5678" } });
    expect(input.value).toBe("123456");
    expect(onChange).toHaveBeenLastCalledWith("123456");
  });

  it("reports a complete code once", () => {
    const onComplete = vi.fn();
    render(<OtpInput aria-label="Code" length={4} onComplete={onComplete} />);
    const input = screen.getByLabelText("Code");
    fireEvent.change(input, { target: { value: "12" } });
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "1234" } });
    expect(onComplete).toHaveBeenCalledWith("1234");
  });
});
