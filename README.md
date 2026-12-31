# Waga Mari Yacht Charters website

Single-page static site for Waga Mari Yacht Charters, replacing the Shopify site at wagamari.com.
Plain HTML, CSS and JavaScript with no build step and no dependencies.

## Pages
- `index.html`: the one-page site (charters, islands, yacht, water toys, food, captain, reviews, Instagram, enquiry, sign-up)
- `menu.html`: food & drinks menus (BBQ, buffets, grill, slushies, drinks)
- `faq.html`: frequently asked questions
- `getting-here.html`: meeting point, map and guest PDF (`assets/waga-mari-getting-here.pdf`)
- `paynow.html`: PayNow payment page (QR in `assets/paynow-qr.png`)
- `terms.html`: Terms of Service (rewritten from the General Terms and Conditions v1.0, 2021)
- `privacy.html`: Privacy Policy (Singapore PDPA)
- `pages/`, `products/`, `collections/`, `policies/`: forwarding pages for old Shopify addresses, built by `tools/make-redirects.py`

## Hosting
Deploy the repository root as a static site on Netlify, Vercel, Cloudflare Pages or GitHub Pages. No build command; publish directory is `/`.

## Things to know
- **Prices**: the calculator on the charter pages and the estimate in the enquiry form read the price list at the top of `assets/price-calc.js`. When a price changes, update it there and on the pages, then run `python3 tools/check-prices.py`. Add the next year's public holidays there once a year.
- **Colours**: palette variables are in `assets/site.css` `:root` (navy #14233a, deep #0b1626, ocean #2e4f6b, accent `--pink` #84acd9, `--turq` #33436f, aqua #d3d8dd, foam #eef0f2, off-white #fafbfc, muted #353a45). `assets/theme.css` loads after `site.css` on every page and holds the navy & metal styling (white logo, silver ticker, accent gradient bands, calmer hero).
- `colours-test.html` and `menu-test.html` are only redirects to the real pages now.
- **Photos** are linked from the Shopify CDN (`cdn.shopify.com/s/files/1/0520/3250/3979/files/...`). Copy them into `assets/img/` and update the `src` paths before the Shopify store is closed.
- **Elfsight widgets**: Google reviews `elfsight-app-fe019a03-79ec-4128-8702-955439b509e4`, Instagram `elfsight-app-88493e86-e26f-4e0b-8e22-f0b47b49eff1`. They load from `static.elfsight.com`.
- **Enquiry and sign-up forms** open WhatsApp (+65 9640 6311) or email with the message written out. To collect submissions instead, set `data-endpoint` on `#enquiry-form` or `#signup-form` to a Formspree (or similar) URL; the script posts JSON there.
- **Animated logo**: `svg[data-logo]` elements are animated by `assets/site.js` (draw-in on the hero, then a gentle swell). `assets/logo.svg` is the static mark.
- Motion respects `prefers-reduced-motion`.

## Publishing (GitHub Pages, same as the Bacino site)
1. Make the repository public (Settings → General → Danger Zone → Change visibility), or use a paid plan.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Live at https://wagamari.com/ since December 2026 (custom domain set in Settings → Pages, which keeps the `CNAME` file). Before that it lived at https://herriotcube.github.io/wagamari/. When you're ready to switch, add a `CNAME` file containing `wagamari.com` (or set the custom domain under Settings → Pages). Then, at your DNS provider, point the apex `wagamari.com` to GitHub's A records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and add a `www` CNAME to `herriotcube.github.io`. Remove the Shopify DNS records for the same names.
4. Tick "Enforce HTTPS" once the certificate is issued.
