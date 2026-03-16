const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const result = await client.query('select current_database() as db, current_user as user');
    console.log(JSON.stringify(result.rows[0]));
  } catch (error) {
    console.error('PG_PROBE_ERROR');
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
