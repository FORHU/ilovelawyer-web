# ilovelawyer-web

The ilovelawyer.com landing page. It sends each visitor on to their country's site: the client app
([ilovelawyer-client](https://github.com/FORHU/ilovelawyer-client)) for people, the lawyer app
(ilovelawyer-app) for lawyers.

## Run it

    pnpm install
    pnpm dev

Open http://ilovelawyer.localhost:3005. Use that name rather than `localhost:3005`: the client app
refuses a typed story, and can't read the language, from a different site.

The links lead to the client app on port 3004 and the lawyer apps on port 3002.

`DEV_GEO_COUNTRY=PH` (or `KR`, `GB`) in `.env` stands in for the visitor's country in development.
`NEXT_PUBLIC_LAWYER_APP_URL_UK`, `_PH` and `_KR` change the local lawyer app addresses.

## Legal pages

`/terms`, `/privacy` and `/refunds` are served here, not redirected to a country's client site. They
show the visitor's country's version (the same pick as the landing page's links; `?country=uk|ph|kr`
names one) and are not indexed. The wording in `src/lib/legal` is copied from ilovelawyer-client:
run `pnpm check:legal` (with a checkout at `../ilovelawyer-client`, or pass its path) to see whether
either side has changed. Korea's privacy page adds an AI overseas-transfer notice fetched from
ilovelawyer-api (`API_URL`, e.g. `https://api.ilovelawyer.com`; locally it defaults to
`http://localhost:3001`). Without `API_URL` in production, or if the API is down, the page shows
its own text without the notice.

## The page

The design is a prototype's markup kept as it was written: `components/gateway/markup.ts` (English
text) with its scripts in `components/gateway/design/` (plain JS, not linted) and its styles in
`gateway.css`. The header, footer, story box and location notice are React. Korean is a dictionary
keyed by the English strings (`lib/marketing/gateway-ko-text.ts`); `localise()` swaps them, and a
test fails if the markup gains a string with no Korean line. The Legal Terminal mock-up inside the
page stays English. Words around the page (meta, header, footer, notice) are in
`lib/marketing/gateway.ts` and `gateway-ko.ts`.

## Check it

    pnpm test
    pnpm typecheck
    pnpm lint

## How a visitor is routed

- Country, in order: a pick in the footer (remembered for a year), then the browser's position,
  then Cloudflare's `CF-IPCountry` header. PH, KR and GB have their own sites; everyone else gets
  the UK.
- Position: when the page opens, the browser asks for the visitor's location
  (`components/gateway/position-routing.tsx`). The coordinates are matched to a country in the
  browser (`lib/tenant/place.ts`) and never sent: only the site is kept, in the `place-site` cookie
  for a day, and the page is rebuilt for it (a Korean position shows the page in Korean). Refusing,
  no answer, or a position outside PH, KR and the UK carries on with the IP country. The outlines are rough, a few kilometres out
  at the coast and tens at some borders.
- Language: Korean for Korea, English otherwise. The header switch overrides it until the visitor
  picks a country again.
- `/go/people` and `/go/lawyers` redirect to that country's site. `/terms`, `/privacy`, `/refunds`,
  `/login` and `/signup` go on to the country's client site.
- A story typed in the hero is posted to the client site's `/handoff/story`, never put in a URL.

## Deploy

CI (`.github/workflows/ci.yml`) lints, type-checks, tests and builds every pull request and push to
`main`. `.github/workflows/deploy-uk.yml` deploys to the UK stack that serves ilovelawyer.com, after
an approval. It is switched off until the steps at the top of that file are done.

`.github/workflows/deploy-dev.yml` deploys every push to `main` to the shared dev host, and
`.github/workflows/deploy-production.yml` deploys every push to `production` to the ilovelawyer
production host, both through SSM as ilovelawyer-client does. The one setting is `API_URL`, a variable
in the `staging` and `production` environments. The steps at the top of each file come first.

To try the image locally:

    docker build -t ilovelawyer-web .
    docker run --rm -p 3005:3005 ilovelawyer-web
