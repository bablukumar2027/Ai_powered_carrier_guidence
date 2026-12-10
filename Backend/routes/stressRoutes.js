import express from "express";
import multer from "multer";
import path from "path";
import StressData from "../Models/StressData.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const getDoc = async () => {
  let doc = await StressData.findOne({ name: "default" });
  if (!doc) doc = await StressData.create({ name: "default" });
  return doc;
};

const updateImg = (req, body) => {
  if (req.file) body.image = `/api/uploads/${req.file.filename}`;
  return body;
};

// ------------ GET ALL --------------
router.get("/", async (req, res) => {
  const doc = await getDoc();
  res.json({ success: true, data: doc });
});

// ------------ SONGS ---------------
router.post("/songs", upload.single("image"), async (req, res) => {
  const doc = await getDoc();
  doc.songs.push(updateImg(req, req.body));
  await doc.save();
  res.json({ success: true, data: doc });
});

router.put("/songs/:id", upload.single("image"), async (req, res) => {
  const doc = await getDoc();
  const song = doc.songs.id(req.params.id);
  if (!song) return res.status(404).json({ success: false });
  song.set(updateImg(req, req.body));
  await doc.save();
  res.json({ success: true, data: doc });
});

router.delete("/songs/:id", async (req, res) => {
  const doc = await getDoc();
  doc.songs.pull(req.params.id);
  await doc.save();
  res.json({ success: true, data: doc });
});

// ------------ PODCASTS ------------
router.post("/podcasts", upload.single("image"), async (req, res) => {
  const doc = await getDoc();
  doc.podcasts.push(updateImg(req, req.body));
  await doc.save();
  res.json({ success: true, data: doc });
});

router.put("/podcasts/:id", upload.single("image"), async (req, res) => {
  const doc = await getDoc();
  const podcast = doc.podcasts.id(req.params.id);
  if (!podcast) return res.status(404).json({ success: false });
  podcast.set(updateImg(req, req.body));
  await doc.save();
  res.json({ success: true, data: doc });
});

router.delete("/podcasts/:id", async (req, res) => {
  const doc = await getDoc();
  doc.podcasts.pull(req.params.id);
  await doc.save();
  res.json({ success: true, data: doc });
});

// ------------ EXERCISES (NO IMAGE) ------------
router.post("/exercises", async (req, res) => {
  const doc = await getDoc();
  const { name, duration, stepsText } = req.body;
  doc.exercises.push({
    name,
    duration,
    steps: stepsText.split("\n").map(s => s.trim()).filter(Boolean)
  });
  await doc.save();
  res.json({ success: true, data: doc });
});

router.put("/exercises/:id", async (req, res) => {
  const doc = await getDoc();
  const ex = doc.exercises.id(req.params.id);
  if (!ex) return res.status(404).json({ success: false });

  const { name, duration, stepsText } = req.body;
  ex.set({
    name,
    duration,
    steps: stepsText.split("\n").map(s => s.trim()).filter(Boolean)
  });
  await doc.save();

  res.json({ success: true, data: doc });
});

router.delete("/exercises/:id", async (req, res) => {
  const doc = await getDoc();
  doc.exercises.pull(req.params.id);
  await doc.save();
  res.json({ success: true, data: doc });
});

export default router;