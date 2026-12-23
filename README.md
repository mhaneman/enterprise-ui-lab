# Enterprise UI Lab

A small full-stack task tracker used as a UI automation target. It is an Ext JS 3.4 grid with a modal form, backed by a Spring Boot API and PostgreSQL.

Everything runs in Docker. The host does not need Java, Maven, Node, pnpm, or PostgreSQL installed.

## Layout

```text
frontend/    React + Material UI home page and Ext JS 3.4 demo, served by Nginx
backend/     Spring Boot 4.2 API (Java 17, Maven)
tests/       Playwright specs, run through Docker
docker/      Postgres init script
```

The browser talks only to Nginx on port 8080. Nginx serves the static UI and proxies `/api` to the Spring Boot container. The backend is not published on the host.

## Run

From the repository root:

```bash
docker compose up -d --build
```

Open [http://localhost:8080/](http://localhost:8080/) for the Material UI home page. The Ext JS demo is at [http://localhost:8080/extjs/index.html](http://localhost:8080/extjs/index.html).

Stop the stack with:

```bash
docker compose down
```

`docker compose down -v` also removes the Postgres volume.

## pnpm

pnpm is available only through Docker. Use it for Node work in `frontend/`; a local pnpm install is not required.

The `pnpm` service is a tools profile, so `docker compose up` does not start it. Commands run with `frontend/` mounted as the working directory:

```bash
docker compose --profile tools run --rm pnpm --version
docker compose --profile tools run --rm pnpm install
docker compose --profile tools run --rm pnpm add <package>
```

A frontend dev server started this way is published on [http://localhost:5173](http://localhost:5173). The production home page is built with pnpm inside the frontend Docker image.

## Tests

Playwright runs in Docker. Specs live in `tests/specs`. Start the app first, then run the test profile:

```bash
docker compose up -d --build
docker compose --profile test run --rm playwright
```

GitHub Actions runs the same Compose stack and Playwright service on push and pull request.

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

Postgres runs as `enterprise-ui-lab-db` and is published on `localhost:5432`.

- database: `extjs_demo`
- user: `postgres`
- password: `your_password`

The `tasks` table and seed rows are created by `docker/postgres/init.sql` on a fresh volume. Hibernate uses `ddl-auto=update` after that.

## License

This project vendors the open-source Ext JS 3.4.1.1 GPL build. Ext JS 3.4 is dual-licensed: GPL v3 for open-source use, or a commercial Sencha license for proprietary use.

Because this repository distributes Ext JS under the GPL, the project is licensed under the **GNU General Public License v3.0**. The full GPL text is in [`LICENSE`](LICENSE). Sencha's Ext JS licensing notice is in [`NOTICE`](NOTICE). The same files are also kept next to the vendored library in `frontend/public/extjs/ext-3.4.1/`.

React, Material UI, Spring Boot, and PostgreSQL keep their own upstream licenses. Using Ext JS in a closed-source product would require Sencha's commercial license instead of the GPL build.
