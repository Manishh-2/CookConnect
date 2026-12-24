import { Router } from "express";
import {
  createUserByAdmin,
  deleteUser,
  getUsers,
} from "../controllers/adminController.js";

const router = Router();

router.get("/users", getUsers);
router.post("/users", createUserByAdmin);
router.delete("/users/:id", deleteUser);

export default router;
