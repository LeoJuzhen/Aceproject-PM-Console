const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const queries = {
      users: 'select count(*)::int as count from "User"',
      projects: 'select count(*)::int as count from "Project"',
      milestones: 'select count(*)::int as count from "Milestone"',
      tasks: 'select count(*)::int as count from "Task"',
      dependencies: 'select count(*)::int as count from "TaskDependency"',
      activityLogs: 'select count(*)::int as count from "TaskActivityLog"'
    };
    const summary = {};
    for (const [key, sql] of Object.entries(queries)) {
      const result = await client.query(sql);
      summary[key] = result.rows[0].count;
    }
    console.log(JSON.stringify(summary, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
