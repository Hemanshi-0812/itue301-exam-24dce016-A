# SwiftParcel Courier Booking & Tracking System

SwiftParcel is a courier booking and tracking application for the ITUE301 practical exam (Set A). Customers can register, book parcels, estimate charges, and view or cancel booked shipments. Agents can manage hub availability and advance parcel statuses. The React 19/Vite frontend calls an Express 5 API backed by MongoDB and Mongoose.

## Setup and run

Requirements: Node.js compatible with Vite 8 and a reachable MongoDB instance.

### Backend

1. In `backend`, copy `.env.example` to `.env`.
2. Set `PORT` (default `5000`), `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` (default `http://localhost:5173`). The local `.env` uses `mongodb://127.0.0.1:27017/swiftparcel`.
3. Run `npm install`.
4. Run `npm run seed` to create the demo data, then `npm run dev` (or `npm start`) to start the API at `http://localhost:5000`.

The seed clears and recreates the **entire Hub collection** and the seeded agent/admin/customer accounts. Public registration always creates customers; agents and admins are created by the seed or by an administrator. Demo credentials:

- Agent: `agent@swiftparcel.com` / `Agent@123`
- Admin: `admin@swiftparcel.com` / `Admin@123`
- Customer: `customer@swiftparcel.com` / `Customer@123`

### Frontend

1. In `frontend`, copy `.env.example` to `.env`. Set `VITE_API_URL`, default `http://localhost:5000/api/v1`.
2. Run `npm install`, then `npm run dev`; open the Vite URL, normally `http://localhost:5173`.
3. Verify with `npm run lint` and `npm run build`.

## API endpoints

All routes use the `/api/v1` prefix. Protected routes use `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/test` | Public | API health check |
| `POST` | `/auth/register` | Public | Register a customer |
| `POST` | `/auth/login` | Public | Sign in and receive a one-hour JWT |
| `POST` | `/admin/users` | Admin | Create an agent or admin account |
| `GET` | `/hubs` | Public | List hubs; returns `X-Cache: MISS` or `HIT` |
| `PATCH` | `/hubs/:id` | Agent or admin | Toggle hub operations and invalidate the hub cache |
| `POST` | `/parcels` | Customer | Book a parcel |
| `GET` | `/parcels/my` | Customer | List the signed-in customer's parcels |
| `PATCH` | `/parcels/:id/cancel` | Authenticated owner | Cancel a parcel while it is booked |
| `PATCH` | `/parcels/:id/status` | Agent or admin | Advance a parcel by one status step |

The server calculates the charge as `round((50 + 20 × weightKg) × multiplier)`. Standard uses a multiplier of `1`; express uses `1.5`.

## Evidence

### 1. Richardson Maturity Model

**Level 2:** The API exposes parcel, hub, and authentication resources with HTTP verbs and meaningful status codes.
It does not provide HATEOAS links, so it does not meet Level 3.

### 2. Bundle size

Measured with `npm run build` in `frontend`. The “before” build temporarily used a static `AgentPanel` import; the final build uses `React.lazy`.

| Build | Main JS bundle | Gzipped |
| --- | ---: | ---: |
| Before lazy loading (static import) | 267.05 kB | 84.67 kB |
| After lazy loading (`React.lazy`) | 268.74 kB | 85.35 kB |

The final build also emits `AgentPanel-CS8fHxkY.js` separately at **0.24 kB** (0.20 kB gzipped). The split is visible in the production build output; the agent component is small, so the lazy-loading runtime makes the main bundle slightly larger in this measurement.

### 3. Screenshots checklist

- [ ] Capture the production build output showing the separate `AgentPanel-*.js` chunk.
- [ ] In browser DevTools, enable Slow 3G and capture Network requests showing that the AgentPanel chunk is requested only when navigating to `/agent`.

### 4. Postman timing table — `GET /api/v1/hubs`

Three samples measured with curl's `-w "%{time_total}"` against the local API; timings are rounded to 0.1 ms.

| Cache result | Request 1 | Request 2 | Request 3 | Average |
| --- | ---: | ---: | ---: | ---: |
| MISS | 11.2 ms | 5.1 ms | 5.7 ms | 7.3 ms |
| HIT | 4.3 ms | 2.2 ms | 2.9 ms | 3.1 ms |

Interpretation: In this local run, cached HITs averaged 3.1 ms versus 7.3 ms for MISS requests because HITs avoid the database read.

### 5. Console-log evidence

Excerpt from the local run; request logging includes the response status and elapsed time, and the parcel notification completes asynchronously afterward:

```text
[POST] [/api/v1/parcels] [201] [5.7 ms]
[NOTIFY] start 2026-12-08T08:45:33.313Z
[POST] [/api/v1/parcels] [201] [4.0 ms]
[NOTIFY] start 2026-12-08T08:45:33.345Z
...
[NOTIFY] done 2026-12-08T08:45:35.318Z
[NOTIFY] done 2026-12-08T08:45:35.349Z
```

### 6. Database error mapping

Observed responses from local curl requests:

Duplicate email (`409`):

```json
{"success":false,"message":"Email already registered"}
```

Mongoose email validation (`400`):

```json
{"success":false,"message":"Path `email` is invalid (not-an-email).","errors":["Path `email` is invalid (not-an-email)."]}
```

The local MongoDB server refused a unique-index build because only about 105 MB was available, below its 500 MB minimum. Duplicate-email registration returns `409` through the pre-insert existence check; free sufficient disk space before relying on database-level unique-index enforcement.

### Local endpoint verification

The following results came from curl requests against the seeded local API. The client-supplied charge of `1` was ignored; a 2 kg express parcel was charged `135`.

| Request | Result |
| --- | --- |
| `GET /test` | `200` |
| `POST /auth/register` | `201`; duplicate email `409`; invalid email `400` |
| `POST /auth/login` | `200`; invalid password `401` |
| `GET /hubs` | `200`, `X-Cache: MISS` then `HIT` |
| `PATCH /hubs/:id` | `200` as agent; `403` as customer; next hub GET was `MISS` |
| `POST /parcels` | `201`; non-operational hub `400` |
| `GET /parcels/my` | `200` as customer; `401` without a token |
| `PATCH /parcels/:id/cancel` | `403` for another customer's parcel; `200` for the owner |
| `PATCH /parcels/:id/status` | `200` for the next step; `400` for a backward move |

### 7. Scaling analysis

With three instances behind a load balancer, each `node-cache` is process-local: caches can diverge, and a hub invalidation on one instance leaves stale values on the others.
The in-process EventEmitter only runs on the instance that handled the booking, and its notification is lost if that instance crashes.
Use Redis for shared cache state and a message queue (RabbitMQ, BullMQ, or SQS) consumed by workers for durable notifications.
Keep the API stateless: avoid instance-local application state, and continue using stateless JWT authentication.
