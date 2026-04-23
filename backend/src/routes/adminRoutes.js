import express from "express";
import { getAnalytics } from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/analytics", protect, authorize("admin"), getAnalytics);

export default router;
