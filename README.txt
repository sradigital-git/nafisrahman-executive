Deploy: upload the contents of this folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).
No build step needed. Entry point: index.html (desktop) - phones/tablets under 1024px are sent to mobile.html automatically.

index.html / mobile.html  public site (desktop / mobile layouts)
admin.html                admin dashboard (unchanged)
supabase-config.js        Supabase URL + anon key (shared by site and dashboard)
site.js                   loads portfolio_content, admin login, contact form -> messages
nav.js                    page stepper, carousel, auto-fit
styles.css                precompiled Tailwind (no CDN needed)
