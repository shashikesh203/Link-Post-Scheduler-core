import "dotenv/config";
import postgres from "postgres";


const sql = postgres({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  max: 10,
});

sql`SELECT 1`
  .then(() => {
    console.log("PostgreSQL Database Connected Successfully!");
  })
  .catch((error) => {
    console.error("PostgreSQL Database Connection Failed:", error);
  });

export default sql;