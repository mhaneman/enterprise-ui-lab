# Ext JS 3.4 Demo

A small full-stack task tracker used as a UI automation target. It is an Ext JS 3.4 grid with a modal form, backed by a Spring Boot API and PostgreSQL.

Everything runs in Docker. The host does not need Java, Maven, or PostgreSQL installed.

## Layout

```text
frontend/    Ext JS 3.4 UI, served by Nginx
backend/     Spring Boot 4.2 API (Java 17, Maven)
docker/      Postgres init script
```

The browser talks only to Nginx on port 8080. Nginx serves the static UI and proxies `/api` to the Spring Boot container. The backend is not published on the host.

## Run

From the repository root:

```bash
docker compose up -d --build
```

Open [http://localhost:8080/index.html](http://localhost:8080/index.html).

Stop the stack with:

```bash
docker compose down
```

`docker compose down -v` also removes the Postgres volume.

## What you should see

The grid loads two seed tasks:

| Title | Status | Priority |
|---|---|---|
| Fix login grid pagination | In Progress | High |
| Automate ComboBox selector | Open | Medium |

**Add Task** opens a modal with a title field and Status and Priority combo boxes. **Delete Selected** removes the selected row.

## API

The API is available through the same origin:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

JSON responses use Ext JS 3 `JsonStore` fields: `success`, `total`, and `data`.

## Database

Postgres runs as `extjs-demo-db` and is published on `localhost:5432`.

- database: `extjs_demo`
- user: `postgres`
- password: `your_password`

The `tasks` table and seed rows are created by `docker/postgres/init.sql` on a fresh volume. Hibernate uses `ddl-auto=update` after that.
