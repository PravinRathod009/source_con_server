import { Router } from "express";
import { handleCreateLead } from "../controllers/lead.controller.js";

const router = Router();

router.post("/", handleCreateLead);

export default router;
