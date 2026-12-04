# GoSCORP Bulgaria website

## Run the content editor locally

The local Decap CMS backend writes edits to the repository files on your computer. It does not publish changes to GitHub.

1. In one terminal, start the local content server:

   ```sh
   npx decap-server
   ```

2. In another terminal, start the website:

   ```sh
   npm run dev
   ```

3. Open [http://localhost:4321/admin/index.html](http://localhost:4321/admin/index.html) and edit a content item. Astro's development server serves this public file at its explicit path; the deployed static site also serves it at `/admin/`. The changes are written to the matching YAML file in `src/content/`.

The repository's Decap configuration enables `local_backend` for this development workflow. Do not enter real applicant information or secrets in local test content.
