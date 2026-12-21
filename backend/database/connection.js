export function normalizeDatabaseUrl(connectionString) {
    const url = new URL(connectionString);
    if (url.searchParams.get("sslmode") === "require") {
        url.searchParams.set("sslmode", "verify-full");
    }
    return url.toString();
}
