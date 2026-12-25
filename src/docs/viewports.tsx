// Viewport presets. The toolbar sizes the preview iframe only in the Storybook UI, so page stories also render inside
// a `ViewportFrame`: a box of the preset size that is a CSS size container. Components that adapt to their container
// (`@container` utilities) then show the mobile, tablet or desktop layout in every story, docs page and a11y run.
import type { Decorator } from "@storybook/react-vite";
import type { ReactNode } from "react";

export const VIEWPORT_PRESETS = {
  mobile: { name: "Mobile (375×667)", width: 375, height: 667, type: "mobile" },
  tablet: { name: "Tablet (768×1024)", width: 768, height: 1024, type: "tablet" },
  desktop: { name: "Desktop (1280×800)", width: 1280, height: 800, type: "desktop" },
} as const;

export type ViewportPreset = keyof typeof VIEWPORT_PRESETS;

const viewport = (name: string, width: number, height: number, type: "mobile" | "tablet" | "desktop") => ({
  name,
  styles: { width: `${width}px`, height: `${height}px` },
  type,
});

/** The Viewport toolbar: the three presets first, then common devices. The rotate button swaps width and height. */
export const toolbarViewports = {
  ...Object.fromEntries(
    Object.entries(VIEWPORT_PRESETS).map(([key, preset]) => [key, viewport(preset.name, preset.width, preset.height, preset.type)]),
  ),
  "mobile-iphone-15": viewport("Mobile · iPhone 15 (393×852)", 393, 852, "mobile"),
  "mobile-iphone-15-pro-max": viewport("Mobile · iPhone 15 Pro Max (430×932)", 430, 932, "mobile"),
  "mobile-pixel-8": viewport("Mobile · Pixel 8 (412×915)", 412, 915, "mobile"),
  "mobile-galaxy-s24": viewport("Mobile · Galaxy S24 (360×780)", 360, 780, "mobile"),
  "tablet-ipad-air": viewport("Tablet · iPad Air (820×1180)", 820, 1180, "tablet"),
  "tablet-ipad-pro-12-9": viewport('Tablet · iPad Pro 12.9" (1024×1366)', 1024, 1366, "tablet"),
  "tablet-galaxy-tab-s9": viewport("Tablet · Galaxy Tab S9 (800×1280)", 800, 1280, "tablet"),
  "desktop-1366x768": viewport("Desktop · 1366×768", 1366, 768, "desktop"),
  "desktop-1440x900": viewport("Desktop · 1440×900", 1440, 900, "desktop"),
  "desktop-1536x864": viewport("Desktop · 1536×864", 1536, 864, "desktop"),
  "desktop-1920x1080": viewport("Desktop · 1920×1080", 1920, 1080, "desktop"),
  "desktop-2560x1440": viewport("Desktop · 2560×1440", 2560, 1440, "desktop"),
};

export function ViewportFrame({ preset, children }: { preset: ViewportPreset; children: ReactNode }) {
  const { width, height, name } = VIEWPORT_PRESETS[preset];
  // Keyboard-scrollable (axe scrollable-region-focusable): with large text sizes the content overflows the frame.
  return (
    <div data-viewport={preset} role="region" aria-label={name} tabIndex={0} className="@container overflow-auto bg-page shadow-ring" style={{ width: `${width}px`, height: `${height}px` }}>
      {children}
    </div>
  );
}

/** Story decorator: `decorators: [inViewport("mobile")]`. Pair it with `parameters.layout: "fullscreen"` or `"centered"`. */
export const inViewport =
  (preset: ViewportPreset): Decorator =>
  (Story) => (
    <ViewportFrame preset={preset}>
      <Story />
    </ViewportFrame>
  );
