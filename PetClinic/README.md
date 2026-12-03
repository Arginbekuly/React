# PetClinic

PetClinic is a veterinary clinic web application. Owners manage pets and book visits, veterinarians manage appointments and care records, and administrators manage accounts and staff profiles. The stack is React, Vite, Tailwind CSS, Express, Prisma, and PostgreSQL.

## Features

- Pet profiles with server-side search, five filters, sorting, and pagination.
- A 30-minute appointment calendar, a care timeline, a printable vaccination passport, and in-app notifications.
- Role-based dashboards, Google and email sign-in, and offline access to the public veterinarian directory.

## Local development

For a fresh checkout, copy the three `.env.example` files to `.env` in the same directories. Match the PostgreSQL credentials in the root and backend files. Set `JWT_SECRET`, `CLIENT_URL`, and `GOOGLE_CLIENT_ID` in the backend. The frontend uses `VITE_GOOGLE_CLIENT_ID` and an optional `VITE_API_URL`.

From the project root in PowerShell:

```powershell
docker compose up -d --wait
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run db:migrate
npm --prefix backend run db:generate
npm --prefix backend run db:seed
```

Start the API and frontend in separate terminals:

```powershell
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open [the application](http://localhost:5174). The API runs at `http://localhost:5000/api/v1` and PostgreSQL at `127.0.0.1:5433`. For Google sign-in, add the frontend origin to the OAuth client's authorized JavaScript origins.

## Accounts and demo data

- Registration creates an owner. To set up the first administrator, register a separate account and run `npm --prefix backend run admin:bootstrap -- admin@example.com`, using its registered email. Sign in again to load the new role.
- To set up a veterinarian, assign the **Vet** role in **User management**, then link the account to a profile in **Veterinarian management**.
- The seed command adds 120 pets for a demo owner and three veterinarian profiles. To see all 120 in your own test account, set `$env:SEED_OWNER_EMAIL = 'test-owner@example.com'` before running `npm --prefix backend run db:seed`. Use an existing owner in a development database.

## Verification

```powershell
npm --prefix backend run db:check
npm --prefix backend run db:validate
npm --prefix backend test
npm --prefix frontend run build
```

API tests use a migrated development database and clean up their own records. To check offline behavior, use the production preview (`npm --prefix frontend run preview`), open **Veterinarians** once, then disconnect and reload. The public directory should remain available. Private pages require a connection.

## API reference

All paths below are relative to `/api/v1`. Authenticated calls send the HttpOnly session cookie. Errors return a JSON `message`. Paginated endpoints return `items`, `page`, `limit`, `total`, and `pages`.

| Resource | Methods and paths | Access and behavior |
| --- | --- | --- |
| Authentication | POST `/auth/register`, `/auth/login`, `/auth/google`, `/auth/logout`; GET `/auth/me` | Register or sign in to issue the session cookie, or read the current session |
| Profile | PUT `/users/profile` | Change the signed-in user's `fullName` |
| Pets | GET, POST `/pets`; GET, PUT, DELETE `/pets/:id` | Owners maintain their own pets. Veterinarians see their patients. Administrators can read active pets. Removal preserves history. |
| Veterinarians | GET `/veterinarians`, `/veterinarians/:id` | Public directory. The list accepts `q`, `page`, and `limit`. |
| Appointments | GET, POST `/appointments`; GET `/appointments/availability`; PATCH `/appointments/:id/status` | Owner booking uses `petId`, `veterinarianId`, ISO `startsAt`, and `reason`. Availability takes the same IDs and ISO `from` and `to` bounds for one calendar day. Status changes use `status`. List filters include `appointmentId`, `status`, `page`, `limit`, and `sort=recent`. |
| Medical records | GET, POST `/pets/:petId/medical-records`; PUT `/pets/:petId/medical-records/:recordId` | Assigned veterinarians record the `visitDate`, `diagnosis`, `treatment`, and optional `notes`. |
| Care timeline | GET `/pets/:petId/timeline` | Authorized viewers see a paginated combination of appointment, medical, and vaccination entries. |
| Vaccinations | GET, POST `/pets/:petId/vaccinations` | Assigned veterinarians record `vaccine`, `administeredOn`, and optional `nextDueOn`. |
| Pet passport | GET `/pets/:petId/passport` | Authorized viewers receive the pet profile, vaccination history, and the latest scheduled dose per vaccine. |
| Notifications | GET `/notifications`; PATCH `/notifications/:id/read` and `/notifications/appointments/:id/read` | Owners see appointment status changes, upcoming and overdue vaccination reminders, and a combined unread count. |
| Dashboard | GET `/dashboard` | Read four scoped statistics and two appointment breakdowns. |
| Users | GET `/admin/users`; PATCH `/admin/users/:id` | Administrator actions. Update fields are `fullName`, `role`, and `enabled`. |
| Staff profiles | GET, POST `/admin/veterinarians`; PUT, DELETE `/admin/veterinarians/:id` | Administrator actions. Create a profile for a `userId` with `specialty`, `bio`, and `active`. DELETE deactivates the profile. |
| Health | GET `/health` | Reports availability of the API and database. |

Pet list query parameters are `q` (name or breed), `species`, `breed`, `gender`, `ageMin`, `ageMax`, `weightMin`, `weightMax`, `page`, `limit`, `sort` (`id`, `name`, `birthDate`, or `weightKg`), and `order` (`asc` or `desc`). A pet write accepts `name`, `species`, `breed`, `gender`, `birthDate` (YYYY-MM-DD), `weightKg`, and optional `notes`. Model relationships and field types are defined in `backend/prisma/schema.prisma`.

## GitHub Pages

1. Deploy Express and PostgreSQL separately. Run `npm run db:migrate` and `npm run db:generate` from `backend`.
2. Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, and `CLIENT_URL` on the backend. Use the Pages origin for `CLIENT_URL` and add it to Google OAuth. Set `AUTH_COOKIE_MODE=partitioned` if the frontend and API are on different sites.
3. In GitHub, choose **Settings → Pages → GitHub Actions**. Set the public repository variables `VITE_API_URL` (HTTPS URL ending in `/api/v1`) and `VITE_GOOGLE_CLIENT_ID`.
4. Run **Actions → Publish PetClinic to GitHub Pages → Run workflow**. Check sign-in and offline behavior on the published URL.

The Pages workflow is `.github/workflows/petclinic-pages.yml`. In the React coursework repository it retains the contents of the `gh-pages` branch and publishes PetClinic under `/React/PetClinic/`. A [Docker Compose setup](docker-compose.deploy.yml) is also available for hosting the frontend and API behind one HTTPS origin.
