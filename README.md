# pet-breed-guides
Dog and cat breed profiles, measurement tips, and collar and harness fit guides for breeds.darkpawpet.com.

## Breed directory

Search 11 dog and 9 cat profiles by breed or nickname. Convert inches and centimeters and choose collar or harness sizing, then open the matching DarkPawPet calculator with real measurements already entered. Breed profiles do not assign a size. Dog harness sizing requires chest girth and accepts neck girth when available.

## Run locally

From the repository root, run `python3 -m http.server 8080` and open http://localhost:8080/. Run `node test.cjs` to check conversions, chart URLs and invalid measurements. No installation or API key is required. To test cross-site integration, place all three public tool repositories in the same parent folder and run `python test_network.py` with Python Playwright and Chromium installed (set `CHROMIUM` to the browser executable if needed). The hero photograph is served by the DarkPawPet Shopify CDN.

## Publishing

Static HTML with relative asset links. The planned canonical host is `breeds.darkpawpet.com`. Configure GitHub Pages from main at the repository root, verify domain ownership and set the custom domain before pointing DNS at GitHub. Check HTTPS and sitemap.xml on the custom host before submitting to Google Search Console. The DNS record and Pages settings are managed separately.

## Brand

The transparent DarkPawPet icon and favicon are shared with [DarkPawPet Tools](https://tools.darkpawpet.com/). Keep the logo files alongside index.html.


## Long-tail phase 1 (2027-01-02)

20 single-breed profiles, not separate near-duplicate pages for every keyword. Eight new guides use AKC/CFA breed sources and individual measuring guidance; existing Yorkie and Devon Rex pages receive fuller sizing answers. Previous 12 URLs are retained. Search Console sitemap was previously submitted; verify publication and monitor coverage, search queries, clicks and downstream product visits before expanding. Keyword volume has not been established. No Shopify, checkout, DNS, other site, shared script or CSS changes.
