const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const result = await client.query(`
      select pid, usename, application_name, state, wait_event_type, wait_event, query
      from pg_stat_activity
      where datname = current_database()
      order by pid;
    `);
    console.log(JSON.stringify(result.rows, null, 2));
  } catch (error) {
    console.error('PG_ACTIVITY_ERROR');
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
