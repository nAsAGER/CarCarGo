import express from "express";
import { User } from "../database/initDb.js";
const router = express.Router();

// GET all users (原功能保留)
router.get("/allUser", async (req, res) => {
  const users = await User.find({});
  return res.json(users);
});

export default router;
