# Redline Syndicate

Street racing career manager built with React. Buy cars from the dealership, tune them in your garage and beat the ten rivals of the blacklist one by one. Every first win pays a bounty and hands you the rival's car as a pink slip, while each race raises police heat that can end in a chase.

**Live demo:** `https://<github-username>.github.io/ReactEndTerm/`

## Features

- **Dealership (primary entity, 140 cars)** with API-level search, 8 filters (class, drivetrain, body, make, country, min price, max price, min power), sorting by 7 fields, ascending/descending order, pagination with configurable page size. Everything is synced with URL query parameters.
- **Car details** with 14 fields, performance bars, watchlist button and purchase form.
- **Garage (secondary entity, full CRUD)** stored in Firestore: buy (create), list and view (read), rename, repaint and install parts (update), sell (delete). Validation, loading, error and success feedback.
- **Races (custom business feature)**: pick a build, race a blacklist rival on their home track. The race engine calculates track ratings from tuned stats, simulates lap times, pays prizes, charges entry fees, updates reputation and heat, runs police pursuits and transfers the rival's car to the garage on the first win. Everything is written in one Firestore transaction.
- **Authentication** with Firebase Auth: signup with email validation, password rules (8+ characters, a number and a special character) and confirmation, login, logout, persistent session, protected routes.
- **Personal data**: watchlist (stored locally for guests, merged into Firestore after login), garage, race history and career stats per user.
- **Dashboard** with 6 calculated statistics, wins by track type (click to filter history), garage by class (click to open the dealership filtered by class), top cars and filterable race history.
- **Real car photos** loaded from the Wikipedia API (free Wikimedia Commons images) in batches of 40 titles, cached in memory, localStorage and the service worker, with a drawn silhouette as a fallback.
- **Almaty territory map**: the blacklist is a city map where each district belongs to a rival; beating the rival turns the district into your territory. Rivals are also shown as WANTED posters with their reward.
- **Showroom garage**: a car-select stage with a lit turntable, neon underglow, arrows and keyboard navigation, street rating and acceleration, top speed and handling bars.
- **PWA**: installable, service worker with precached app shell, NetworkFirst caching for API data, CacheFirst for fonts, offline page, online/offline banner, Firestore offline persistence.

## Tech stack

React 18, React Router 6, Redux Toolkit, Firebase Authentication, Cloud Firestore, Vite, vite-plugin-pwa (Workbox).

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the config of your Firebase web app, then open `http://localhost:5173`.

| Script | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist` |
| `npm run preview` | Serve the production build (service worker active) |
| `npm run generate:data` | Regenerate `public/api/cars.json` and `public/api/rivals.json` |

## Environment variables

| Name | Description |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender id |
| `VITE_FIREBASE_APP_ID` | Firebase app id |
| `VITE_BASE_PATH` | Base path of the deployed app, `/` locally, `/ReactEndTerm/` on GitHub Pages |

## Firebase setup

1. Create a Firebase project and a web app.
2. Enable **Authentication → Email/Password**.
3. Create a **Firestore** database and publish the rules from `firestore.rules`.
4. Add the deployment domain to **Authentication → Settings → Authorized domains**.

## API documentation

The car catalog and the rival list are served by an extended fake API (`src/api/fakeServer.js`). It loads its tables from `public/api/*.json`, parses URLs with query parameters, simulates network latency of 220–900 ms and returns Promises. Errors are `ApiError` objects with `status` and `code` (`not-found`, `network-error`, `server-error`).

### `GET /cars`

| Parameter | Example | Description |
| --- | --- | --- |
| `q` | `supra` | Search in make, model, trim and engine |
| `class` | `A,S` | Car classes (D, C, B, A, S), comma separated |
| `drivetrain` | `RWD,AWD` | RWD, AWD, FWD |
| `body` | `coupe` | coupe, sedan, hatchback, muscle, roadster |
| `make` | `Nissan` | Exact make |
| `country` | `Japan` | Country of origin |
| `minPrice` / `maxPrice` | `20000` | Price range |
| `minHp` | `300` | Minimum power |
| `sort` | `hp` | price, hp, year, topSpeed, acceleration, handling, name |
| `order` | `desc` | asc or desc |
| `page` | `2` | Page number, starts at 1 |
| `limit` | `12` | Page size, 1–48 |

Response:

```json
{
  "data": [{ "id": "car-024", "make": "Nissan", "model": "240SX S14", "...": "..." }],
  "meta": { "total": 34, "page": 1, "limit": 12, "totalPages": 3, "sort": "hp", "order": "desc" }
}
```

### `GET /cars/:id`

Returns one car or `404 not-found`.

### `GET /cars/meta`

Returns filter options: `makes`, `countries`, `priceRange`, `total`.

### `GET /rivals` and `GET /rivals/:id`

Returns blacklist rivals with their car embedded.

### Wikipedia API (car photos)

`GET https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=960&redirects=1&origin=*&titles=Nissan Silvia|Toyota AE86`

Each car has a `wiki` field with its article title. `imageService` groups titles requested in the same moment into one request, follows redirects and returns the article's lead photo. Photos are free licensed images from Wikimedia Commons; the details and tuning pages link to the source article.

### Firestore

| Path | Operations | Description |
| --- | --- | --- |
| `users/{uid}` | read, create, update | Player profile: cash, rep, heat, defeated rivals, stats |
| `users/{uid}/garage/{buildId}` | full CRUD | Builds: car snapshot, name, color, part levels, invested money |
| `users/{uid}/races/{raceId}` | read, create | Race results |
| `users/{uid}/favorites/{carId}` | read, create, delete | Watchlist |

Security rules allow every user to access only their own documents.

## Data models

Defined in `src/api/schemas.js`.

**Car**: `id, make, model, trim, year, country, body, drivetrain, engine, hp, torque, weight, acceleration, topSpeed, handling, carClass, price, color, wiki, description`

**Rival**: `id, rank, alias, crew, bio, carId, car, parts, skill, track { name, type, lengthKm }, bounty, repReward`

**Build**: `id, carId, car, name, color (neon underglow), parts { engine, turbo, nitrous, tires, chassis }, invested, source, createdAt, updatedAt`

**Race**: `id, rivalId, rivalAlias, rivalRank, buildId, buildName, trackName, trackType, result, playerTime, rivalTime, reward, entryFee, repGain, heatAfter, pursuit, fine, pinkSlip, createdAt`

**Player**: `displayName, email, cash, rep, heat, defeated, wins, losses, busts, escapes, earnings, createdAt`

## Project structure

```
src/
  api/          fake server, ApiError, query string builder, schemas
  config/       Firebase initialization
  services/     cars, rivals, auth, player, garage, race, favorites, cache, storage
  logic/        parts pricing, tuning math, race engine
  store/        Redux store and slices (auth, player, garage, races, favorites, toasts)
  hooks/        custom hooks
  components/   reusable UI components
  layouts/      RootLayout, GarageLayout
  routes/       ProtectedRoute, GuestRoute
  pages/        one file per page
  styles/       base, layout, components, pages
  utils/        formatting and validation
```

## Routing

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | public |
| `/about` | About | public |
| `/login`, `/signup` | Login, Signup | guests only |
| `/dealership` | Items list | public |
| `/dealership/:carId` | Item details | public |
| `/garage` | Garage (secondary entity management) | protected |
| `/garage/:buildId` | Build tuning, nested in GarageLayout | protected |
| `/blacklist` | Rivals | protected |
| `/blacklist/:rivalId` | Race | protected |
| `/dashboard` | Dashboard | protected |
| `/profile` | Profile, watchlist, activity | protected |
| `/offline` | Offline page | public |
| `*` | Not found | public |

All pages except Home are loaded with `React.lazy` and `Suspense`.

## State management and hooks

Redux Toolkit holds global state: auth user, player profile, garage builds, race history, watchlist and toasts. Firestore `onSnapshot` listeners in `useSessionSync` keep the store in sync, so every change is reflected everywhere without manual refetching. Local UI state (form inputs, selected build, garage sort, dashboard filters) stays in components.

| Hook | Purpose |
| --- | --- |
| `useDebounce` | Debounces the search input |
| `useFetch` | Data fetching with loading, error and data states, abort on change and protection from out-of-order responses |
| `useCarFilters` | Reads and writes search, filters, sort and pagination in the URL with `useSearchParams` |
| `useGarage` | Buy, tune, rename, repaint and sell with feedback |
| `useRace` | Runs the race transaction, cool down action |
| `useFavorites` | Watchlist for guests (localStorage) and users (Firestore) |
| `useDashboardStats` | Calculates dashboard statistics with `useMemo` |
| `useSessionSync` | Auth listener and Firestore subscriptions |
| `useCarPhoto` | Loads a car photo through `imageService` with fallback |
| `useOnlineStatus`, `useOfflineRedirect` | Connection status and offline page redirect |
| `useForm`, `useAuth`, `useToast` | Form state, auth selectors, notifications |

## Caching

- **Request cache**: `carsService` and `rivalsService` keep responses for 2 and 5 minutes and share in-flight requests, so the same query is never requested twice. `invalidate()` clears them.
- **No duplicate requests**: `useFetch` only runs when the canonical request key (sorted query string) changes.
- **Stale responses**: every request has an id and an `AbortController`; only the latest response is applied.
- **Service worker**: app shell precached, `api/*.json` NetworkFirst with 4 s timeout, Google Fonts StaleWhileRevalidate and CacheFirst.
- **Car photos**: Wikipedia answers NetworkFirst, image files CacheFirst for 30 days, photo URLs kept in localStorage for 7 days.
- **Firestore**: persistent local cache keeps garage, races and profile available offline.

## Offline demo

1. Open the deployed app and visit a few pages.
2. DevTools → Network → Offline. The red banner appears, visited pages and the catalog still work.
3. To see the offline page, clear the `redline-api` cache in DevTools → Application → Cache Storage, stay offline and open the dealership.
4. Switch back online: the green banner appears and the offline page returns to the requested page.

## Deployment

GitHub Actions workflow `.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages. Add the six `VITE_FIREBASE_*` values as repository secrets and set **Settings → Pages → Source** to **GitHub Actions**.
