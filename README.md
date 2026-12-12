# ui

Flexweb UI: the design system (React + shadcn/ui + shared CSS tokens), its Storybook, and later the admin panel SPA,
user portal and front-end edit mode.

- **Tokens**: `src/styles/tokens.css` is the single source of colors, type, spacing, radius, shadows and motion for the
  panel and for sites, in light and dark (`data-theme` on `<html>`).
- **Components**: `src/components/{atoms,molecules,organisms,templates,pages}`, built on shadcn/ui and Lucide icons,
  using tokens only.
- **Storybook**: Storybook 10 with Atomic Design levels (`00 Foundations` … `05 Pages`), light/dark and es/en
  toolbars, one docs page per component. Preview: `sb-flexweb-ui.alebak.dev`.

```sh
npm ci
npm run storybook
```

Checks, the a11y run and the Dokploy preview: [STORYBOOK-DOKPLOY.md](STORYBOOK-DOKPLOY.md). Contributor and agent
rules: [AGENTS.md](AGENTS.md).

## License

MIT. Only redistributable sources: no React Bits (MIT + Commons Clause) or similar.
