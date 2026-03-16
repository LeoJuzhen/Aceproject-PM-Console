const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const targets = [45252, 46100];
    for (const pid of targets) {
      await client.query('select pg_terminate_backend($1)', [pid]);
    }
    console.log('TERMINATED');
  } catch (error) {
    console.error('PG_TERMINATE_ERROR');
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
