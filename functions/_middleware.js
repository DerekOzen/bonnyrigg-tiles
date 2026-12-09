// Nifty — redirect handler (Cloudflare Pages Function). v3
// Managed by the dashboard — 301 Redirect Bulk Delete & Replace. Do not edit by hand.
//
// Jobs (all run ONLY after normal serving, and only when a request would otherwise 404 — real pages,
// assets and existing redirects are never touched; a path that looks like a file is left alone):
//  1) If this site has a live custom domain, send the Cloudflare *.pages.dev duplicate address to that
//     domain with a 301 (so the pages.dev copy doesn't linger or get indexed).
//  2) Old/deleted URL -> its redirect target, DIRECTLY. These sites use trailing-slash URLs, so an old
//     link requested without its slash (or in the wrong case) — exactly what Google indexed and what
//     people click — matches neither an asset nor Cloudflare's slash/case-sensitive _redirects, and
//     404s. REDIRECTS below is this site's own redirect map, keyed by the canonical (lowercase + single
//     trailing slash) old path; we send the visitor STRAIGHT to the final target in ONE 301 — no
//     /old -> /old/ -> /target chain, whatever capitalisation or trailing slash they used.
//  3) Otherwise, if only the slash/case differs from a real page, send them to its canonical form.

const REDIRECTS = {"/products/classic-grand-shower/":"/collections/showers/","/products/classic-shower-on-bracket/":"/collections/showers/","/products/exclusive-combination-wall-mixer/":"/collections/combo-mixer/","/products/exclusive-wall-mixer/":"/collections/wall-mixer/","/products/luxury-basin-mixer/":"/collections/basin-mixer/","/products/luxury-grand-2-in-1-shower-top-inlet/":"/collections/showers/","/products/luxury-swivel-bath-spout/":"/collections/bath-spouts/","/products/luxury-wall-mixer/":"/collections/wall-mixer/","/products/malo-wall-mixer/":"/collections/wall-mixer/","/products/mosman-swivel-bath-spout/":"/collections/bath-spouts/","/products/niagara-bath-spout/":"/collections/bath-spouts/","/products/ocean-bath-spout/":"/collections/bath-spouts/","/products/parker-basin-mixer/":"/collections/basin-mixer/","/products/rio-black-curved-vanity/":"/collections/vanity/","/products/rio-white-curved-vanity/":"/collections/vanity/","/blogs/news/":"/guides/","/collections/building-supplies/":"/collections/trade-supplies/","/collections/frontpage/":"/shop/","/collections/shower-arms/":"/collections/showers/","/collections/shower-heads/":"/collections/showers/","/collections/shower-sets/":"/collections/showers/","/collections/showers-multi-function/":"/collections/showers/","/collections/tools/":"/collections/trade-supplies/","/collections/wet-saws/":"/collections/tiling-tools/","/collections/all/":"/shop/","/collections/":"/shop/","/tile/outdoor-tiles/":"/collections/outdoor-tiles/","/pages/about-us/":"/about/","/pages/contact/":"/showroom/","/pages/faqs/":"/faqs/","/pages/gallery/":"/gallery/","/pages/privacy-policy/":"/privacy-policy/","/pages/sales-terms-conditions/":"/sales-terms-conditions/","/pages/vehicle-loading-policy/":"/vehicle-loading-policy/","/products/classic-2-in-1-shower/":"/collections/showers/","/products/classic-basin-mixer/":"/collections/basin-mixer/","/products/classic-bath-spout/":"/collections/bath-spouts/","/products/classic-wall-mixer/":"/collections/wall-mixer/","/products/corner-fit-bath/":"/collections/bath-tub/","/products/egg-shape-bath/":"/collections/bath-tub/","/products/espada-bath/":"/collections/bath-tub/","/products/exclusive-basin-mixer/":"/collections/basin-mixer/","/products/freemantle-bath-1690x790x610mm-gloss-white-non-overflow/":"/collections/bath-tub/","/products/glamour-basin-mixer/":"/collections/basin-mixer/","/products/glamour-combination-mixer/":"/collections/combo-mixer/","/products/glamour-wall-mixer/":"/collections/wall-mixer/","/products/high-back-bath/":"/collections/bath-tub/","/products/jeni-sink-mixer/":"/collections/kitchen-mixer/","/products/lucia-bath/":"/collections/bath-tub/","/products/luxury-2-in-1-shower-top-inlet/":"/collections/showers/","/products/luxury-combination-mixer/":"/collections/combo-mixer/","/products/luxury-hand-shower-rail/":"/collections/showers/","/products/malo-basin-mixer/":"/collections/basin-mixer/","/products/mimi-hand-shower-rail/":"/collections/showers/","/products/mosman-basin-mixer/":"/collections/basin-mixer/","/products/mosman-combination-mixer-chrome/":"/collections/combo-mixer/","/products/mosman-hand-shower-rail/":"/collections/showers/","/products/mosman-wall-mixer/":"/collections/wall-mixer/","/products/nano-scratch-resistant-sink/":"/collections/kitchen-sinks/","/products/parker-combination-mixer/":"/collections/combo-mixer/","/products/parker-hand-shower-rail/":"/collections/showers/","/products/parker-swivel-bath-spout/":"/collections/bath-spouts/","/products/parker-wall-mixer/":"/collections/wall-mixer/","/products/pavilion-corner-fit-bath/":"/collections/bath-tub/","/products/piccolo-basin-mixer/":"/collections/basin-mixer/","/products/piccolo-wall-mixer/":"/collections/wall-mixer/","/products/ronda-bath-1350x1350x620mm-gloss-white-overflow/":"/collections/bath-tub/","/products/round-back-to-wall-bath/":"/collections/bath-tub/","/products/sikaceram�-690-elite/":"/products/sikaceram-690-elite/","/products/square-multi-fit-bath/":"/collections/bath-tub/","/products/waverly-fluted-ribbed-back-to-walk-bath/":"/collections/bath-tub/","/cart/":"/enquiry-cart/","/collections/kitchen-mixer/kitchen-mixer/":"/collections/kitchen-mixer/","/collections/tiles/tiles/":"/collections/tiles/","/products/ovo-toilet/":"/collections/toilet/","/products/sikatile-405-lite-13-5kg/":"/products/sikatile-400-evo-pro-20kg/"};

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Health check — lets the dashboard confirm the handler is live on a site.
  if (url.pathname.toLowerCase() === "/__nifty-redirect-handler") {
    return new Response("nifty-redirect-handler-ok", {
      status: 200,
      headers: { "content-type": "text/plain", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }

  // 1) Send the Cloudflare *.pages.dev duplicate address to the live domain (301).
  if (url.hostname.endsWith(".pages.dev")) {
    url.protocol = "https:";
    url.hostname = "bonnyriggtiles.com.au";
    return Response.redirect(url.toString(), 301);
  }

  const res = await next();
  if (res.status !== 404) return res;

  const path = url.pathname;
  const last = path.split("/").pop() || "";
  if (/\.[a-z0-9]{1,8}$/i.test(last)) return res; // looks like a file — leave alone

  // Canonical page form on these trailing-slash sites: lowercase, exactly one trailing slash.
  const canonical = path.toLowerCase().replace(/\/+$/, "") + "/";

  // 2) Old/deleted URL with a redirect -> straight to the final target (one hop), any case/slash.
  const target = REDIRECTS[canonical];
  if (target) return Response.redirect(new URL(target, url).toString(), 301);

  // 3) Only slash/case differs from a real page -> canonical form (the page itself then serves it).
  if (canonical !== path && canonical !== "/") {
    const u = new URL(url.toString());
    u.pathname = canonical;
    return Response.redirect(u.toString(), 301);
  }
  return res;
}
