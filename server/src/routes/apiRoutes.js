import express from "express";
const router = express.Router();
import { User } from "../models/User.js";

router.get("/allUser", async (req, res) => {
  const users = await User.find({});
  return res.json(users);
});

export default router;