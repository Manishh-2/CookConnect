import { Router } from "express";
import { deleteUser, getUsers } from "../controllers/adminController.js";

const router = Router();

router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);

export default router;
