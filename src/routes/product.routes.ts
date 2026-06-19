import { Router } from "express";
import ProductController from "../controllers/product.controller.js";

const router = Router();

router.post("/", ProductController.create);
router.get("/", ProductController.getAll);
router.get("/:id", ProductController.getOne);




export default router;