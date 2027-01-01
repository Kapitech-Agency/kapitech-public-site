# Kapitech public website — V11
Approved V11 visual design, connected to the existing AMS public CMS. The production build uses Node 22 and Vite, produces static HTML with canonical metadata, redirects and Apache routing in dist. No admin credentials, production mock writes, or AMS database changes are part of this release.
- npm ci
- npm run lint
- npm run build
- npm run test
Hostinger's existing static deployment builds with npm run build. Public CMS reads and submission receipts use the existing AMS public API. New CMS detail pages are resolved at runtime; SEO documents and sitemap reflect the published CMS build snapshot.

## Public AI readability
The production build generates semantic HTML fallback, llms.txt, and Markdown
alternates for published canonical routes. These are based on the checked
release snapshot; the live CMS remains authoritative and updated publication
metadata requires rebuilding. No MCP server, write endpoint, or private AMS
data is exposed. The robots declaration permits public search and reserves
model-training rights. Staging stays non-indexable.
