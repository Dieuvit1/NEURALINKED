import { Router } from "express";
import { getEnigme1, submitAnswerEnigme1 } from "../controllers/enigme1Controller.js";

const router = Router();
t
router.get("/:code/current", getEnigme1);
router.post("/:code/answer", submitAnswerEnigme1);

export default router;
