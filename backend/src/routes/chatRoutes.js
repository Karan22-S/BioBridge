import express from "express";
import { getConversation, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/send", protect, sendMessage);
router.get("/conversation", protect, getConversation);

export default router;
