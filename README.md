# Astro remote image filename reproduction

Astro 7.5.0 can fail during a static build with `ENAMETOOLONG` when a
remote image's pathname ends in a long basename.

## Reproduce

On Linux, use [pnpm 12.29.0](https://pnpm.io/installation).
The install provisions Node.js 26.13.0.

```sh
pnpm install --frozen-lockfile
pnpm run control
pnpm run repro
```

The Hono server exposes two routes that return the same 16 × 16 PNG.
Both scripts run `repro.ts` with the same Astro image settings.
`control` passes `--short` to select `/shortimage.png`, while `repro`
selects the route with 241 ASCII letters followed by `.png`.

**Expected:** Both builds succeed.

**Actual:** The control succeeds. The long-name build fails when Astro
tries to open the remote image cache metadata file
(`node_modules/.astro/assets/<name>_<hash>.webp.json`). On a filesystem
with a 255-byte filename limit, the `.webp` name fits but the metadata
filename exceeds the limit after Astro adds `.json`.
