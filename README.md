# Professional Calculator App (React + Vite + Tailwind)

This is a polished, colorful, professional calculator app built with React and Vite, styled with Tailwind CSS.

## Quick start (locally)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start dev server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Preview the production build:
   ```bash
   npm run preview
   ```

## Notes

- Tailwind CSS is included as a dev dependency. If you prefer not to install Tailwind, remove the `@tailwind` directives in `src/index.css` and add your own styles.
- The evaluator uses a small sanitizer and a `Function` wrapper to evaluate expressions. For production or untrusted input usage, consider replacing with `mathjs` or a proper parser to avoid risks.
- Deploy to Vercel by connecting your repo and setting the build command to `npm run build` and the output directory to `dist`.
