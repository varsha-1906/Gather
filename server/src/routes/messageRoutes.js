import { Router } from "express";
import { getMessages, listConversations, openConversation } from "../controllers/messageController.js";
import asyncHandler from "../middleware/asyncHandler.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.use(authMiddleware);
router.get("/conversations", asyncHandler(listConversations));
router.post("/conversations", asyncHandler(openConversation));
router.get("/conversations/:conversationId", asyncHandler(getMessages));

export default router;
