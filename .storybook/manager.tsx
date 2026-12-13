// The manager bundle compiles JSX with the classic runtime (React.createElement), so React must be in scope.
import React from "react";
import { Select } from "storybook/internal/components";
import { addons, types, useGlobals } from "storybook/manager-api";
import { create } from "storybook/theming";
import registry from "../src/styles/themes/themes.json";

addons.setConfig({
  theme: create({ base: "light", brandTitle: "Flexweb UI" }),
});

// Variant: the third theme control (issue #2, owner feedback on PR #3). It appears only for a family with several
// palettes in the current mode and lists only that mode's palettes; the first one is the default (no data-variant).
// The preview decorator validates the value again, so a stale variant after a family or mode change is ignored.
function VariantTool() {
  const [globals, updateGlobals] = useGlobals();
  const family = registry.find((item) => item.id === globals.theme) ?? registry[0];
  const mode = globals.mode === "dark" ? "dark" : "light";
  const palettes = family?.modes[mode] ?? [];
  if (!family || palettes.length < 2) return null;
  const selected = palettes.some((palette) => palette.id === globals.variant) ? globals.variant : palettes[0]?.id;
  return (
    <Select
      key={`${family.id}/${mode}`}
      ariaLabel={`${family.name} ${mode} variant`}
      tooltip="Variant of the theme in this mode"
      defaultOptions={selected}
      options={palettes.map((palette) => ({ title: palette.name, value: palette.id }))}
      onSelect={(value) => updateGlobals({ variant: value })}
    >
      Variant
    </Select>
  );
}

addons.register("flexweb/theme-variant", () => {
  addons.add("flexweb/theme-variant/tool", {
    title: "Variant",
    type: types.TOOL,
    match: ({ viewMode, tabId }) => (viewMode === "story" || viewMode === "docs") && !tabId,
    render: () => <VariantTool />,
  });
});
