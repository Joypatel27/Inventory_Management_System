// import dotenv from "dotenv";
import app from "./app";
import pool from "./config/db";

// dotenv.config();
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    const res = await pool.query("SELECT 1"); //SELECT NOW()
    console.log("database connected sucessfully");
    // console.log(res.rows[0]);

    app.listen(PORT, () => {
      console.log(`server running on PORT: ${PORT}`);
    });
  } catch (err) {
    console.error("database connection failed");
    console.error(err);
  }
}
startServer();
