const { Client } = require('pg');
const rawUrl = process.argv[2];
const url = new URL(rawUrl);
const targetDb = url.pathname.replace(/^\//, '');
url.pathname = '/postgres';
(async () => {
  const client = new Client({ connectionString: url.toString() });
  try {
    await client.connect();
    const exists = await client.query('select 1 from pg_database where datname = $1', [targetDb]);
    if (exists.rowCount === 0) {
      await client.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`CREATED:${targetDb}`);
    } else {
      console.log(`EXISTS:${targetDb}`);
    }
  } catch (error) {
    console.error('PG_CREATE_DB_ERROR');
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
