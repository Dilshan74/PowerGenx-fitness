# Power GenX Fitness — React frontend

Complete responsive UI for the existing Power GenX Fitness Express/MongoDB V2 backend. Includes a standalone HTML prototype and editable React source code. Uses React/Vite, Lucide icons and Recharts, with a custom charcoal/electric-lime design.

## Preview immediately (no setup)

Open the provided **Power_GenX_Fitness_UI_Preview.html** in Chrome/Edge (or use the built dist/index.html in this folder). Choose Member login, then Admin demo / Client demo / Instructor demo. The banner clearly identifies fictional preview data. Switch roles from the banner. Demo edits are in memory for this page session, reset on reload, and never write to the backend. No demo passwords or accounts are created in MongoDB.

## Run against your backend

1. Extract this folder, open a terminal in it, and keep your Power GenX Fitness backend running on port 5000.
2. Run:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

3. Open the Vite URL (normally http://localhost:5173). The environment value is:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

4. Ensure the backend .env CORS_ORIGIN permits the actual frontend URL. Sign in using your seeded admin or registered client/instructor account.

The standalone file is intended for local demo. Live authentication should be used from the Vite server, not file://. Live errors never silently fall back to demo data. The JWT is kept in session storage; production deployments should assess token storage, XSS protection, HTTPS and secure authentication.

## Pages

- Public landing and login, role-based navigation and dashboard layouts
- Admin: overview, member list (search and paging), register/edit/deactivate clients, instructor list and registration/edit, assignment retry/reassignment, BMI records, fitness plans, progress, reports/CSV, notifications and account settings
- Client: overview, profile, current BMI and history, agreed goal and intake update, nutrition and exercise drafts, instructor, progress/measurement entries, notifications and settings
- Instructor: overview, assigned client list, client details, measurement updates, exercise plan review, progress, feedback, notifications and profile/settings
- Client selection screens re-use the detail, chart and plan components, so the designs remain consistent.

Registration calls POST /clients; the V2 backend creates BMI, provisional consultation route, assignment and fitness plan draft. In live mode all real records are returned from the backend, not calculated from fictional defaults. A live BMI preview is displayed for convenience. There are no auto calorie, gram, weight-target or exercise-intensity prescriptions. Display the server's plan review status and distinguish a provisional consultation route from an individually confirmed goal.

## Build

```powershell
npm run build
npm run preview
```

Vite builds one HTML file with the assets and code inlined. Client-side hash routes support static preview.

## API integration

The source API client calls the documented V2 routes with Authorization: Bearer token and serialized JSON. Live mode uses the configured API URL. Route-level UI guards complement, and do not replace, backend authorization. Demo mode uses an isolated mock data layer. Some API actions depend on a seeded database, role, and backend status. A user can only manually review an exercise draft as an assigned instructor; this is not diet approval or medical clearance.

## Photos

The gym and meal photographs are illustrative, not photos of Power GenX Fitness facilities/members.
- Gym photo: https://unsplash.com/s/photos/gym-wallpaper (image https://images.unsplash.com/photo-1728486145245-d4cb0c9c3470)
- Meal/lifestyle photo by Clark Douglas: https://unsplash.com/photos/a-woman-is-holding-a-bowl-of-food-VepJDAuitQ4

The code uses optional Google Fonts CSS with system font fallbacks. The demo works without a backend; fonts can fall back when offline. No external image calls needed.
