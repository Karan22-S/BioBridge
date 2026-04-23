import express from "express";
import { addMaterial, getDemandSupplyMatch, listMaterials } from "../controllers/materialController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", protect, authorize("supplier"), addMaterial);
router.get("/list", protect, listMaterials);
router.get("/match", protect, authorize("plant"), getDemandSupplyMatch);

export default router;
