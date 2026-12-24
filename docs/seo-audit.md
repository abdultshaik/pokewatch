# PokéWatch SEO audit

Audit date: 24 December 2026. Production observations refer to https://pokewatch-zeta.vercel.app before these local changes. At the time of the audit, the changes were in the local seo-audit branch and had not been deployed.

## Observed baseline

Live robots.txt allows crawling and references the production sitemap. The sitemap uses the production host and lists the homepage, guide, catalogues, seasons and episodes; journey is excluded. A sampled episode's raw HTML contained a title, description, self-canonical, OG tags, JSON-LD, H1, breadcrumbs, date, label and season/next links without JavaScript. This sample and source review is not a full crawl.

Catalogue HTML initially contains eight cards; pagination and filters use JavaScript. Season episode links are rendered in HTML. Images already use responsive WebP sources, dimensions, lazy card loading and a high-priority hero. These observations are not measured Core Web Vitals or an accessibility pass.

## Local changes

Catalogue H1s now identify Pokémon. Catalogue descriptions and episode metadata are more specific. The guide explains optional movie and special placement without claiming canon. A no-JavaScript list exposes remaining catalogue titles as links without changing JavaScript pagination.

Structured data now describes a WebPage (or homepage WebSite) with the applicable TVEpisode, TVSeason or Movie as its main entity. U.S. dates were removed from datePublished rather than presenting them as universal first publication dates. This does not imply rich-result eligibility.

Optional HTML-tag support reads GOOGLE_SITE_VERIFICATION at build time and emits the validated content value on the homepage when set. The existing HTML-file verification and Vercel rewrite are separate and must remain in place; Search Console previously confirmed ownership using that file.

## Research and opportunities

Anime Filler List (https://www.animefillerlist.com/shows/pokemon) offers a compact episode list and canon/filler filters. FuransuJapan (https://furansujapan.com/en/pokemon-watch-order/) organizes series, films and Horizons and uses Japanese numbering for filler lists. Their classifications differ; neither is an authority for PokéWatch labels.

Practical opportunities include where to start, numbering differences, optional film placement and what filler labels mean. The guide addresses these questions. Add researched, sourced and maintained answers instead of mass-producing keyword pages; search volume and difficulty were not measured.

## Indexing and verification still needed

Journey remains noindex and outside the sitemap. Episode pages have a title, date, label and navigation but little original context, making them comparatively thin. Monitor Search Console indexing and usefulness; improve valuable context before selective noindex. Do not blanket-noindex or canonicalize distinct episodes without evidence. No comprehensive duplicate-content or production crawl was completed; see the local crawl follow-up below.

Node.js 22.24.0 built 1,422 pages with the production SITE_URL. A local pattern check found unique titles and descriptions, one H1 and matching self-canonicals on 1,421 indexable generated pages; the extra HTML file is Google's verification file. JSON-LD was present on all 1,422 generated index pages and parsed without errors on indexable pages. The XML sitemap had 1,421 unique production-host URLs, each with a local file. These checks do not establish semantic correctness or replace a crawl. A test verification token appeared in the generated homepage. At the time of these checks, the changes were local and had not been deployed.

Test representative catalogue, season, episode, movie and special pages with JavaScript disabled and enabled; verify progress, filtering, resume and backup. Run mobile Lighthouse and field Core Web Vitals, keyboard and screen-reader checks, and social sharing debuggers. Inspect Search Console coverage and submit the sitemap after deployment. Results and rankings are not guaranteed.

PageSpeed Insights mobile lab on the live homepage (23 December local time) reported performance, accessibility, best practices and SEO scores of 100, with FCP 0.9 s, LCP 1.2 s, TBT 0 ms and CLS 0. No field data was available. This was one emulated run of the pre-change site, not a site-wide or manual accessibility pass. Insights estimated 91 KiB image savings and 140 ms from render-blocking requests; evaluate compression and CSS carefully without changing visual quality.
A local pattern scan of double-quoted anchor hrefs in 1,422 generated index pages found 22,820 same-origin anchors and no missing destination files or invalid URLs. This is not an HTTP crawl: it did not check fragments, redirects, external links, JavaScript-generated links or reachability. On the local server, the homepage, first season, two episodes, movie catalogue and first movie were visually sampled. Episode 1 progress was checked, persisted on refresh and then reset; other functionality was not comprehensively tested.

With JavaScript disabled in DevTools, the local homepage exposed remaining catalogue links in the noscript list; a link to Horizons led to its season and first episode. The movie and special catalogues linked to The First Movie and Pokemon Origins, respectively. Their visible content and navigation loaded. Filters, progress and other interactive controls require JavaScript. This was a small sample, not an exhaustive accessibility or crawler test; JavaScript was re-enabled afterward.

A local pattern check found og:title, og:description, og:url, og:image and twitter:card tags in all 1,422 generated index pages, including the noindex journey. A HEAD request to the production shared image returned 200. This does not validate social-platform rendering, cache freshness or every tag value; test actual sharing previews after deployment.


## Follow-up checks

A local raw-HTML HTTP crawl from the homepage fetched 1,422 paths and followed 22,820 same-origin anchors. It found 0 HTTP failures or redirects and 0 missing targets among 2,833 fragment references; all 1,421 sitemap URLs were reached. This tests the Python server, not Vercel, and excludes external URLs, query variants, assets and JavaScript-generated links. The crawl preceded the site-name metadata change below.

A mobile Lighthouse run on the local First Movie page scored Performance 100, Accessibility 100, Best Practices 96 and SEO 100. The console error was a 404 for the Vercel insights script on the local Python server. This is one automated lab sample, not a complete accessibility or field Core Web Vitals assessment. Keyboard, screen reader and other templates still need manual testing.

OpenGraph.xyz simulations of the live homepage (Facebook, X and Discord) and First Movie (Facebook) showed titles and the shared image; Discord also showed the homepage description. The tool flagged missing og:site_name and possible homepage-description truncation. These are simulations of pre-change production, not native platform or cache tests. Added the accurate site name locally; Node 22 rebuilt 1,422 pages and a pattern check found it on all 1,422 index pages. Recheck platform previews after deployment. At the time of these follow-up checks, the changes were local and uncommitted.


Additional local checks: Mobile Lighthouse accessibility-only scored 100 on the homepage, Indigo League season, S01E01 and Specials catalogue. These automated samples leave manual checks and screen-reader testing outstanding. On Specials, keyboard focus reached Skip to content, filters and the Origins link; Enter opened it. Slash opened search; Pikachu returned 7 matches. Escape first cleared the query, then closed the dialog. On the local origin, S01E01 was marked watched, remained 1/52 after reload, and was unchecked afterward.
