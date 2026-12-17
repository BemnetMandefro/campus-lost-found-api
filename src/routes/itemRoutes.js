import { Router } from "express";
import * as itemController from "../controllers/itemController.js";
import {
  validateNewItem,
  validateItemUpdate,
} from "../middleware/validateItem.js";
import { demoGuard } from "../middleware/demoGuard.js";

const router = Router();

router.get("/", itemController.getItems);
router.get("/:id", itemController.getItem);
router.post("/", validateNewItem, itemController.createItem);
router.patch("/:id/claim", itemController.claimItem);
router.patch("/:id", validateItemUpdate, itemController.updateItem);
router.delete("/:id", demoGuard, itemController.deleteItem);

export default router;
