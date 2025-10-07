Local DB setup (optional)

If you want to create the Postgres schema and seed districts from your machine, set the `DATABASE_URL` environment variable to your Postgres connection string (for example the Supabase database connection string) and run:

PowerShell (Windows):

```powershell
$Env:DATABASE_URL = "postgres://postgres:password@db.host:5432/postgres"
npm run db:setup
```

macOS / Linux:

```bash
export DATABASE_URL="postgres://postgres:password@db.host:5432/postgres"
npm run db:setup
```

This will execute `scripts/001_create_tables.sql` and `scripts/002_seed_rwanda_districts.sql` and print the `districts` count.
