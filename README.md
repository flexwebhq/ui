# ui

Flexweb UI: the design system (React + shadcn/ui + shared CSS tokens), its Storybook, and later the admin panel SPA,
user portal and front-end edit mode.

- **Tokens**: `src/styles/tokens.css` is the single source of colors, type, spacing, radius, shadows and motion for the
  panel and for sites. Theme families are token files registered in `src/styles/themes/` (`data-theme` = family, `data-mode` =
  light/dark on `<html>`) under an
  optional brand layer that may override only the accent (see `src/styles/themes/README.md`).
- **Components**: `src/components/{atoms,molecules,organisms,templates,pages}`, built on shadcn/ui and Lucide icons,
  using tokens only.
- **Storybook**: Storybook 10 with Atomic Design levels (`00 Foundations` … `05 Pages`), theme, mode, content-language (es/en
  demo copy) and viewport toolbars, English docs, one docs page per component. Storybook of `main`: `sb-flexweb-ui.alebak.dev`.

```sh
npm ci
npm run storybook
```

Checks, the a11y run, Dokploy and per-PR review over Tailscale: [STORYBOOK-DOKPLOY.md](STORYBOOK-DOKPLOY.md). Contributor and agent
rules: [AGENTS.md](AGENTS.md).

## License

MIT. Only redistributable sources: no React Bits (MIT + Commons Clause) or similar. Third-party color palettes and their notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
