import { readdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { normalizeDatabaseUrl } from "./database/connection.js";

if (!process.env.DATABASE_URL_UNPOOLED && !process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL_UNPOOLED ou DATABASE_URL é obrigatório para executar as migrações.");
}

const pool = new Pool({
    connectionString: normalizeDatabaseUrl(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL),
    max: 1,
});
const migrationsDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "database", "migrations");

async function migrate() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS app_schema_migrations (
            name TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);

    const migrations = (await readdir(migrationsDirectory))
        .filter((name) => /^\d+_.+\.sql$/.test(name))
        .sort();

    for (const name of migrations) {
        const applied = await pool.query(
            "SELECT 1 FROM app_schema_migrations WHERE name = $1",
            [name],
        );
        if (applied.rowCount > 0) continue;

        const sql = await readFile(resolve(migrationsDirectory, name), "utf8");
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query(sql);
            await client.query("INSERT INTO app_schema_migrations (name) VALUES ($1)", [name]);
            await client.query("COMMIT");
            console.log(`Applied database migration: ${name}`);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    if (migrations.length === 0) {
        throw new Error("Nenhuma migração de banco de dados foi encontrada.");
    }
}

try {
    await migrate();
} finally {
    await pool.end();
}
