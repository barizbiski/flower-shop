# References for CMS setup

## Related Specs

_None._ The pre-flight check found no overlap: the `login-signup` epic covers only auth routes and code paths.

## Similar Implementations

### Local Postgres service

- **Location:** `docker-compose.yml`
- **Relevance:** the `directus` service is added next to the existing `db` service.
- **Key patterns:** a pinned image, a host port chosen to avoid clashes (5433 → 5432), a named data volume, and a password from env with a local-only default.

### Environment placeholders

- **Location:** `.env.example`
- **Relevance:** the Directus variables are documented here.
- **Key patterns:** placeholder values only (`YOUR_SECRET_HERE`), a comment per variable, and generation hints for secrets.

### node-pg-migrate ownership

- **Location:** `apps/backend/src/db/migrate.ts`, `apps/backend/src/db/migrations/`
- **Relevance:** these define the tables Directus must not manage: `users`, `sessions` and `pgmigrations`.
- **Key patterns:** SQL migrations tracked in the `pgmigrations` table.

### Backend test databases

- **Location:** `apps/backend/test/helpers/testApp.ts`
- **Relevance:** each backend test file creates a throwaway `flower_test_*` database with node-pg-migrate only, without Directus tables. Directus tests (T12) must run against the dev Directus instead, and future checkout tests will need the catalog tables in their test databases.
