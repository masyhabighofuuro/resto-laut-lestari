require("dotenv").config();
const { pool } = require("../db/pool");

pool
  .query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
  .then((result) => {
    console.log("DB OK:", result.rows.map((row) => row.tablename));
    return pool.end();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
