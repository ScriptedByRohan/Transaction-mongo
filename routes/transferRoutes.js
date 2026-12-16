import express from "express";

import { transferMoney } from "../controllers/transferController.js";

const router = express.Router();

router.post("/transfer", transferMoney);

export default router;