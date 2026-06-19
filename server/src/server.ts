// import dotenv from "dotenv";
import pool from "./config/db";

// dotenv.config();

async function testConnection() {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("database connected sucessfully");
    console.log(res.rows[0]);
  } catch (err) {
    console.error("database connection failed");
    console.error(err);
  }
}

testConnection();
