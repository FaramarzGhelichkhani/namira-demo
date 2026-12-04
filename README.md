# NAMIRA — Client Presentation 6

Static Persian floral boutique demo on the develop branch.

## Run

Serve the repository root with any static HTTP server, for example:

    python -m http.server 8080

Open index.html. Presentation controls select three themes and three independent
visual experiences. “نمایش بدون کنترل‌ها” opens the responsive website preview.
The same home and product templates adapt to the available viewport.

## Demo behavior

Browse and search the sample catalog, filter and sort products, select product
variants, add independent items and extras, edit the cart, and complete the
three-step checkout. Payment and tracking are local simulations.
Enter sample information only. Cart, product drafts, checkout drafts, selected
theme, and completed mock orders persist in localStorage under namira-demo-v6.
Client feedback remains local and can be exported from the presentation panel.

## Files

- index.html and assets/presentation-*.js — presentation controls and comparison
- assets/pages.js — preserved home and product templates
- assets/system.css and assets/shared.js — shared tokens, font, navigation and footer
- assets/store.js — mock catalog and persisted purchase state
- assets/router.js and assets/shop.js — static routes and shopping screens
- assets/*.jpg — extracted concept photography and current comparison screenshots
- assets/Vazirmatn-LICENSE.txt — SIL Open Font License bundled with local WOFF2 fonts

The existing concept photography is retained. Images and prices are illustrative.
Size selections use the concept image and do not claim exact physical dimensions.
The sample catalog includes 15 products. New demo products reuse concept
photography. Production photos and specifications require a later content pass.
The 3D experiences retain their existing conceptual geometry, WebGL renderer,
fallback, and reduced-motion controls. Physical mobile GPU performance remains
unverified.

## Static hosting

For Cloudflare Pages, connect this repository, choose develop for the preview,
leave the build command empty, and use the repository root as the output folder.
The checked-in _headers and HTML retain noindex. All internal demo routes use a
hash and relative asset URLs, including when hosted under a subdirectory.
No backend or package install is required. Deployment has not been verified.

## Verification

Chromium checks cover independent cart items and extras, totals, three themes,
reload persistence, product drafts, empty search, checkout draft recovery,
currency selection, order confirmation and tracking. Home, product, listing and
cart were checked at 360, 390, 768, 1024 and 1440 pixels with no horizontal overflow
or JavaScript errors. Reduced-motion preference was checked.
These checks exercise the mock demo. Payment, delivery and backend services
are simulated. USD uses the fixed sample product prices from the UX design
document. Demo destinations use its sample USD delivery fee of $4.

## Opening film

The two ten-second edits use live-action footage from Pexels. The portrait edition uses vertical originals to preserve the framing on phones.

- Landscape shots: [garden roses](https://www.pexels.com/video/32171992/), [flower shop window](https://www.pexels.com/video/6764517/), [woman with roses](https://www.pexels.com/video/6637356/).
- Portrait shots: [dew-covered roses](https://www.pexels.com/video/7814662/), [flower market](https://www.pexels.com/video/27461781/), [woman with roses](https://www.pexels.com/video/5909012/).
