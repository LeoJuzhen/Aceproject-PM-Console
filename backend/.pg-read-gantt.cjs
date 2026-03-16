const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const tasks = await client.query('select id, name, description from "Task" order by id');
    const milestones = await client.query('select id, name from "Milestone" order by id');
    console.log('---TASKS---');
    console.log(JSON.stringify(tasks.rows, null, 2));
    console.log('---MILESTONES---');
    console.log(JSON.stringify(milestones.rows, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
