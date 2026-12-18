# Bechedaw web

Next.js client for Bechedaw.com. Project documentation is in `../docs`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Main packages

- **Next.js** and **React**: App Router pages
- **ShadCN UI**: UI components in `components/ui`, built on Radix UI (`radix-ui`)
- **zod**: form validation, with the same rules as the API
- **Tailwind CSS**: styling; the theme is in `app/globals.css`
- **Lucide** (`lucide-react`): icons

Add a ShadCN component with `npx shadcn@latest add <name>`. When the CLI asks to overwrite an existing component, answer no: some have our own sizes and variants.
