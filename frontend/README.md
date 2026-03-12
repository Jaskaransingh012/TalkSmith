# TalkSmith Frontend (Next.js)

This is the Next.js App Router frontend for TalkSmith.

## Requirements

- Node.js 18+
- npm 9+

## Setup

```bash
cd frontend
npm install
```

## Run

```bash
npm run dev
```

Default URL: `http://localhost:3000`

## Build

```bash
npm run build
npm start
```

## Environment

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (optional for local non-auth flows)

Behavior:
- If Clerk key is present, auth components are enabled.
- If Clerk key is missing, the app runs in fallback mode without Clerk-bound runtime errors.

## Recent Frontend Stability Updates

- Root layout structure corrected for App Router (`html/body` at top level).
- Hydration mismatch reduced in Creative Lab by removing render-time `window`-dependent transforms.
- Shared stable type modules added under `types/` to replace invalid `.next` generated-type imports.
- Type strictness improvements applied across interview/profile/gravity components.

## Troubleshooting

### 1) `Unable to acquire lock ... .next/dev/lock`

Another `next dev` process is already running.

```powershell
Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'next\\dist\\bin\\next|next dev' } | Select-Object ProcessId, CommandLine | Format-List
Stop-Process -Id <PID> -Force
```

Then restart:

```bash
npm run dev
```

### 2) `Cannot render a sync or defer <script> outside the main document`

Ensure providers are rendered inside `<body>` in `app/layout.tsx`, not wrapped around `<html>`/`<body>`.

### 3) Hydration mismatch warnings

Avoid SSR/client divergence from runtime-only values in initial render (for example `window.innerWidth`, `Date.now()`, `Math.random()`).

