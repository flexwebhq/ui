import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocaleContext, localize, useLocale } from "./locale";
import { RoleContext, useRole } from "./role";
import { VIEWPORT_PRESETS, toolbarViewports, ViewportFrame } from "./viewports";

describe("copy helper", () => {
  it("picks the toolbar language", () => {
    function Probe() {
      return <span>{useLocale()}</span>;
    }
    render(
      <LocaleContext.Provider value="en">
        <Probe />
      </LocaleContext.Provider>,
    );
    expect(screen.getByText("en")).toBeTruthy();
  });

  it("localizes a bilingual value", () => {
    expect(localize({ es: "Guardar", en: "Save" }, "en")).toBe("Save");
    expect(localize({ es: "Guardar", en: "Save" }, "es")).toBe("Guardar");
  });
});

describe("role", () => {
  it("defaults to the site admin and follows the provider", () => {
    function Probe() {
      return <span>{useRole()}</span>;
    }
    const { unmount } = render(<Probe />);
    expect(screen.getByText("site-admin")).toBeTruthy();
    unmount();
    render(
      <RoleContext.Provider value="manager">
        <Probe />
      </RoleContext.Provider>,
    );
    expect(screen.getByText("manager")).toBeTruthy();
  });
});

describe("viewport presets", () => {
  it("defines mobile, tablet and desktop", () => {
    expect(VIEWPORT_PRESETS).toEqual({
      mobile: expect.objectContaining({ width: 375, height: 667 }),
      tablet: expect.objectContaining({ width: 768, height: 1024 }),
      desktop: expect.objectContaining({ width: 1280, height: 800 }),
    });
  });

  it("offers the presets in the viewport toolbar", () => {
    for (const key of ["mobile", "tablet", "desktop"]) expect(toolbarViewports).toHaveProperty(key);
  });

  it("frames a story at the preset width as a size container", () => {
    render(
      <ViewportFrame preset="mobile">
        <p>content</p>
      </ViewportFrame>,
    );
    const frame = screen.getByText("content").parentElement as HTMLElement;
    expect(frame.style.width).toBe("375px");
    expect(frame.dataset.viewport).toBe("mobile");
    expect(frame.className).toContain("@container");
  });
});
