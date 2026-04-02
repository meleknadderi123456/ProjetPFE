const express = require("express");
const router = express.Router();
const {
  getEmployees,
  addEmployee,
  deleteEmployee,
  updateEmployee
} = require("../controllers/employeesController"); 

// GET all employees
router.get("/", getEmployees);

// ADD employee
router.post("/", addEmployee);

// UPDATE employee
router.put("/:id", updateEmployee);

// DELETE employee
router.delete("/:id", deleteEmployee);

module.exports = router;