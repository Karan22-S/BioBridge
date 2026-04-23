import express from "express";
import { createOrder, listOrders, updateOrderStatus } from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", protect, createOrder);
router.get("/", protect, listOrders);
router.patch("/:id/status", protect, updateOrderStatus);

export default router;
