import { Router } from "express";
import { searchUsers } from "../controllers/userController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authMiddleware, asyncHandler(searchUsers));

export default router;
