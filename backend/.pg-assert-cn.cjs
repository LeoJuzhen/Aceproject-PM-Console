const { Client } = require('pg');
const url = process.argv[2];
(async () => {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const task = await client.query('select name from "Task" where id = $1', ['task_a']);
    const milestone = await client.query('select name from "Milestone" where id = $1', ['milestone_1']);
    const taskName = task.rows[0]?.name;
    const milestoneName = milestone.rows[0]?.name;
    console.log(JSON.stringify({
      taskName,
      milestoneName,
      taskNameMatches: taskName === '项目启动',
      milestoneNameMatches: milestoneName === '需求冻结'
    }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  } finally {
    try { await client.end(); } catch {}
  }
})();
