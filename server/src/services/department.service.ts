import pool from "../config/db";

const fetchDepartment = async () => {
  const res = await pool.query("SELECT * FROM departments order by id");
  return res.rows;
};
export default fetchDepartment;
