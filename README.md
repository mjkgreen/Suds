# Suds 🍺

**Suds** is the social app for logging alcoholic beverages, following friends, and tracking your personal stats and streaks.

Built with **Expo**, **Supabase**, and **RevenueCat**, Suds combines habit tracking with a social layer to help you stay mindful and share your recreational drinking journey with friends.

---

## 🚀 Key Features

### 🆓 Free Tier
- **Drink Logging**: Log any drink (beer, wine, cocktail, spirit, etc.) with quantity, notes, and GPS location.
- **Social Feed**: Follow friends and see their activity in a real-time, infinite-scroll feed.
- **Heatmap**: View all your logged drinks on a native map.
- **Streaks & Goals**: Track drinking and sober streaks, and set weekly consumption goals.
- **Milestones**: Earn gamified badges for various drink counts and types.
- **Sessions**: Group multiple drinks into a single "Night Out" session.

### ⭐ Suds Plus (Premium)
- **Advanced Analytics**: Detailed trends by week/month, day-of-week, and year-over-year.
- **BAC Estimator**: Real-time blood alcohol content estimate based on your active session.
- **Full History**: Access your entire drinking history and historical trends.
- **Data Export**: Export your logs to CSV for personal use.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Expo](https://expo.dev) (SDK 58) / React Native |
| **Routing** | Expo Router v3 |
| **Backend** | [Supabase](https://supabase.com/) (PostgreSQL + PostGIS, Auth, Storage) |
| **Data Fetching** | [TanStack Query v5](https://tanstack.com/query/latest) |
| **Global State** | [Zustand](https://github.com/pmndrs/zustand) |
| **Styling** | [NativeWind v4](https://www.nativewind.dev/) (Tailwind CSS) |
| **Payments** | [RevenueCat](https://www.revenuecat.com/) |
| **Build/Deploy** | EAS (Expo Application Services) |

---

## 📂 Project Structure

```text
suds/
├── app/                # Expo Router screens (file-based routing)
│   ├── (auth)/         # Authentication screens
│   ├── (tabs)/         # Bottom tab navigation screens
│   └── user/           # User profile and edit screens
├── src/
│   ├── components/     # Reusable UI components (Atomic design)
│   ├── hooks/          # Custom hooks for data fetching & logic
│   ├── lib/            # Third-party service clients & constants
│   ├── stores/         # Zustand state management
│   └── types/          # TypeScript definitions & DB models
├── supabase/           # SQL migrations and DB logic
└── assets/             # Branding, icons, and static images
```

---

## 🏁 Getting Started

### 1. Prerequisites
- **Node.js**: (LTS recommended)
- **Git**
- **Supabase Account**
- **RevenueCat Account** (for premium features)

### 2. Local Setup
1. **Clone the repository**:
   ```bash
   git clone https://github.com/mjkgreen/suds.git
   cd suds
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root directory based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase and RevenueCat credentials:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_RC_IOS_KEY`
   - `EXPO_PUBLIC_RC_ANDROID_KEY`

### 3. Environment Variables (full list)
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_RC_IOS_KEY`
   - `EXPO_PUBLIC_RC_ANDROID_KEY`
   - `EXPO_PUBLIC_AUTH_URL` — set to `http://localhost:8081` in dev, `https://drink-with-suds.com` in prod
   - `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` — Google OAuth Web client ID
   - `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` — Google OAuth iOS client ID

### 4. Backend Implementation
1. Go to your **Supabase Dashboard**.
2. Run the SQL migrations found in `/supabase/migrations/` sequentially (001-007) or use the **`combined.sql`** script for a fresh setup.
3. Enable the **PostGIS** extension in the Supabase extension dashboard.
4. Create a public storage bucket named **`avatars`**.

---

## 🌐 Production

**Live at:** [drink-with-suds.com](https://drink-with-suds.com)

- Set `EXPO_PUBLIC_AUTH_URL=https://drink-with-suds.com` in your prod environment
- Google OAuth redirect URI (in Google Cloud Console): `https://gbenibgytweskljxneup.supabase.co/auth/v1/callback`
- Apple web OAuth (Services ID return URL): `https://gbenibgytweskljxneup.supabase.co/auth/v1/callback`

---

## 📱 Running the App

Run the development server:
```bash
npm run start
```

- **iOS**: Press `i` to open in Xcode Simulator (requires macOS).
- **Android**: Press `a` to open in Android Emulator.
- **Web**: Press `w` to open in your browser.
- **Physical Device**: Scan the QR code with the **Expo Go** app.

---

## 🧪 Testing

CI (`.github/workflows/ci.yml`) runs all of this on every pull request and every push to `main`.

| Command | What it checks |
| :--- | :--- |
| `npm test` | Unit tests (`*.test.ts`, plain logic in Node) and component tests (`*.test.tsx`, rendered with React Native Testing Library under `jest-expo`) |
| `npm run typecheck` | TypeScript across the app (Supabase edge functions are Deno and checked separately) |
| `npm run check` | Both of the above |
| `npm run test:db` | Applies every migration to a scratch Postgres and runs the SQL tests in `supabase/tests/` (privacy rules, share links) |
| `npm run db:types` | Regenerates `src/types/database.generated.ts` from the migrations |

**Where tests go**
- Logic: next to the file, e.g. `src/lib/capture.test.ts`.
- Components: in a `__tests__` folder beside the component, e.g. `src/components/drink/__tests__/CameraCapture.test.tsx`. Mock native modules (camera, haptics) in the test; shared mocks live in `jest.setup.components.js`.
- Database rules: a `supabase/tests/*.test.sql` file. Each runs in its own rolled-back transaction; act as a user with `SET ROLE authenticated` plus `request.jwt.claim.sub` (see `privacy.test.sql`).

**Database tests and types** need a local Postgres 16 with PostGIS and a superuser:
```bash
PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres npm run test:db
PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres npm run db:types
```
After adding a migration, run `npm run db:types` and commit the result. CI fails if the generated types don't match the migrations. Types the database can't express (JSON shapes, text columns holding a fixed set of values) go in `src/types/database.ts`, never in the generated file.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

