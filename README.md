# Campus Lost & Found API

## About the Project

A backend-only REST API for reporting, browsing, updating, claiming and deleting lost and found items on a university campus. Built for the BeXpert Week 04 assignment. Data is stored in memory.

## Features

- Create, read, update and delete lost/found reports
- Filter reports by `type` and `status`
- Claim an item (a second claim is rejected with 409)
- Reusable validation middleware
- Request logging middleware
- Demo-only admin guard on DELETE
- Centralized error handling with consistent JSON errors

## Technologies Used

- Node.js
- Express
- ES Modules
- dotenv

## Project Structure

```
campus-lost-found-api/
  src/
    server.js
    routes/itemRoutes.js
    controllers/itemController.js
    services/itemService.js
    middleware/requestLogger.js
    middleware/validateItem.js
    middleware/demoGuard.js
    middleware/errorHandler.js
    utils/HttpError.js
  package.json
  .env.example
  .gitignore
  README.md
```

- **Routes** map endpoints to handlers.
- **Controllers** handle HTTP input/output and ID parsing.
- **Services** hold the data and business rules (including the claim rule).
- **Middleware** handles logging, validation, the demo guard and errors.

## Installation and How to Run

```bash
git clone https://github.com/BemnetMandefro/campus-lost-found-api.git
cd campus-lost-found-api
npm install
cp .env.example .env
npm start
```

The server runs on `http://localhost:3000`. Set `DEMO_ROLE=admin` in `.env` (and restart) to allow deletion.

## API Endpoints

| Method | Endpoint             | Description                                                         | Success |
| ------ | -------------------- | ------------------------------------------------------------------- | ------- |
| GET    | /api/items           | List all reports. Optional `?type=lost\|found&status=open\|claimed` | 200     |
| GET    | /api/items/:id       | Get one report                                                      | 200     |
| POST   | /api/items           | Create a report (starts as `open`)                                  | 201     |
| PATCH  | /api/items/:id       | Update name, description, location, type or category                | 200     |
| PATCH  | /api/items/:id/claim | Claim an open item                                                  | 200     |
| DELETE | /api/items/:id       | Delete a report (demo admin only)                                   | 204     |

Sample request:

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"USB-C Charger","description":"White 65W laptop charger","location":"Engineering Building","type":"found"}'
```

Sample response (201):

```json
{
  "id": 7,
  "name": "USB-C Charger",
  "description": "White 65W laptop charger",
  "location": "Engineering Building",
  "type": "found",
  "status": "open",
  "dateReported": "2026-12-17"
}
```

All errors use the shape `{ "error": "message" }`.

## Validation and Business Rules

- `name`, `description`, `location` must be non-empty strings; `type` must be `lost` or `found`.
- New reports always start with status `open`; the server sets `id`, `status` and `dateReported`.
- Only an `open` item can be claimed; a repeat claim returns 409.
- `status` cannot be changed through `PATCH /api/items/:id`; only the claim endpoint changes it.
- Unknown query parameters or values for filtering return 400.
- Malformed IDs return 400; unknown IDs return 404.
- Business rules live in the service layer.

## Middleware and Request Lifecycle

Order of registration in `server.js`:

1. `requestLogger` logs method, URL, status code and duration
2. `express.json()` parses JSON bodies
3. Item router (`/api/items`), where route-level middleware runs before the controller:
   - `POST /` -> `validateNewItem` -> controller -> service
   - `PATCH /:id` -> `validateItemUpdate` -> controller -> service
   - `DELETE /:id` -> `demoGuard` -> controller -> service
4. 404 fallback for unknown routes
5. `errorHandler` (4 arguments) catches all errors and returns consistent JSON

## Testing Evidence (success + failure cases)

Tested with curl (screenshots/collection are in the `/screenshots` folder or linked here).

| #   | Case                   | Request                                          | Expected                             |
| --- | ---------------------- | ------------------------------------------------ | ------------------------------------ |
| 1   | List all               | `GET /api/items`                                 | 200                                  |
| 2   | Filter                 | `GET /api/items?type=found&status=open`          | 200                                  |
| 3   | Invalid filter         | `GET /api/items?type=stolen`                     | 400                                  |
| 4   | Get one                | `GET /api/items/1`                               | 200                                  |
| 5   | Missing item           | `GET /api/items/999`                             | 404 `Item not found`                 |
| 6   | Create valid           | `POST /api/items`                                | 201                                  |
| 7   | Empty name             | `POST /api/items` with `"name":""`               | 400 `A valid name is required`       |
| 8   | Claim open item        | `PATCH /api/items/1/claim`                       | 200, status `claimed`                |
| 9   | Claim again            | `PATCH /api/items/1/claim`                       | 409 `Item already claimed`           |
| 10  | Update bypassing claim | `PATCH /api/items/2` with `{"status":"claimed"}` | 400                                  |
| 11  | Delete as student      | `DELETE /api/items/2`                            | 403 `Admin access required`          |
| 12  | Delete as admin        | `DELETE /api/items/2` (`DEMO_ROLE=admin`)        | 204                                  |
| 13  | Malformed JSON         | `POST` with broken JSON body                     | 400 `Malformed JSON in request body` |
| 14  | Bad ID                 | `GET /api/items/abc`                             | 400 `Invalid item ID`                |

## Known Limitations (in-memory storage, demo guard)

- Data is stored in memory and resets whenever the server restarts.
- The demo guard uses a server-side `DEMO_ROLE` variable. It is **not** real authentication and applies to every client.
- No database, login system, file uploads or frontend.

## Author

Bemnet Mandefro - BeXpert Backend Week 04
