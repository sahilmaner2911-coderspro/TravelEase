# TravelEase Backend (Spring Boot + PostgreSQL)

## Prerequisites
- Java 21+ (detected Java 25 LTS on this machine)
- Apache Maven (`mvn`) — install to build & run (`mvn` was not found on PATH during scaffolding)
- PostgreSQL running locally on port `5432`

## Setup
1. Create the PostgreSQL database:
   ```sql
   CREATE DATABASE travelease;
   ```
2. Run [schema.sql](./src/main/resources/schema.sql) and [data.sql](./src/main/resources/data.sql) once (or set `spring.sql.init.mode: always` in `application.yml` for first boot).
3. Configure environment variables (optional):
   - `DB_URL` (default `jdbc:postgresql://localhost:5432/travelease`)
   - `DB_USERNAME` (default `postgres`)
   - `DB_PASSWORD` (default `postgres`)
   - `GEMINI_API_KEY` (enables live Myra.AI via Gemini API; when unset, backend returns honest demo fallback responses)
4. Start the server:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

## REST Endpoints (`/api/v1`)
- `GET /api/v1/flights/search?from=&to=&date=&cabinClass=`
- `GET /api/v1/flights/airlines`
- `GET /api/v1/flights/airports`
- `GET /api/v1/flights/calendar-prices?from=&to=&date=`
- `GET /api/v1/destinations`
- `GET /api/v1/wishlist` | `POST /api/v1/wishlist` | `DELETE /api/v1/wishlist/{id}`
- `GET /api/v1/bookings` | `POST /api/v1/bookings` | `DELETE /api/v1/bookings/{id}`
- `POST /api/v1/ai/travel-assistant`

