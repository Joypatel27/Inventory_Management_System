import { Request, Response } from "express";
import fetchDepartment from "../services/department.service";

const getDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await fetchDepartment();
    res.status(200).json({
      success: true,
      message: "department get sucessfully",
      data: departments,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};
export default getDepartments;
