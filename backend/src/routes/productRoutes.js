import express from "express";
import { addProduct, addReview, listProducts } from "../controllers/productController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", protect, authorize("plant"), addProduct);
router.get("/", protect, listProducts);
router.post("/review", protect, authorize("customer"), addReview);

export default router;
