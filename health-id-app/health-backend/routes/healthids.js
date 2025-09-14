import express from "express";
import HealthID from "../models/HealthID.js";  // CORRECT

const router = express.Router();


// Create Health ID
router.post("/", async (req, res) => {
  try {
    const newRecord = new HealthID(req.body);
    await newRecord.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all Health IDs
router.get("/", async (req, res) => {
  try {
    const records = await HealthID.find();
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Health ID by ID
router.get("/:id", async (req, res) => {
  try {
    const record = await HealthID.findById(req.params.id);
    if (!record) return res.status(404).json({ message: "Not found" });
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Health ID
router.put("/:id", async (req, res) => {
  try {
    const updated = await HealthID.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete Health ID
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await HealthID.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
