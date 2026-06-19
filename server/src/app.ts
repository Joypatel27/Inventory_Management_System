import express from "express";
import cors from "cors";
import departmentRoutes from "./routes/department.routes";

const app = express(); //create express application

app.use(cors()); //allow requests from differernt domains

app.use(express.json()); //enable json body parsing

app.get("/get", (req, res) => {
  res
    .status(200)
    .json({ sucess: true, message: "backend connected sucessfully" });
});

app.use("/api/departments", departmentRoutes);
export default app;
