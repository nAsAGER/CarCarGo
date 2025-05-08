import express from "express";
import { User } from '../database/initDB.js';

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const users = await User.find({}, { password_hash: 0 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await  User.findById(req.params.id, { password_hash: 0 });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
