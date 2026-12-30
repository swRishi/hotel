# Deployment

## Now: one Render service

Render runs `npm install`, then `npm start`. The server builds the pages, opens them at once,
and connects to the database in the background. Required settings: `MONGO_URI`, `JWT_SECRET`,
`NODE_ENV=production`. Set the health check path to `/`, not `/api/health`, so a database
problem does not take the public pages down.

On Render's free plan the service sleeps when nobody visits, so the first page can take
up to a minute.

## Optional: pages on Cloudflare, so they never sleep

1. In Render, add `api.mansarovarguesthouse.com.np` as a custom domain and set
   `ALLOWED_ORIGINS=https://www.mansarovarguesthouse.com.np,https://mansarovarguesthouse.com.np`.
2. In Cloudflare Pages, connect this repository. Build command `npm run build`, output `dist`,
   variable `API_BASE=https://api.mansarovarguesthouse.com.np`.
3. Test on the `pages.dev` address (add it to `ALLOWED_ORIGINS` while testing).
4. Only then point `www` at Cloudflare. To go back, point `www` at Render again.

The staff panel stays on the backend: `https://api.mansarovarguesthouse.com.np/admin/`.

## Undo a release

In Render, open the service, Events, choose the earlier deploy and Rollback. In git, use `git revert`.

## Search engines

After release, add the site in Google Search Console and submit `/sitemap.xml`.
