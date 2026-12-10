import mongoose from "mongoose";

const QuoteSchema = new mongoose.Schema({
  text: { type: String, required: true },
  author: { type: String, default: "Unknown" }
});

const SongSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: String,
  description: String,
  image: String,
  url: String
});

const PodcastSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: String,
  description: String,
  url: String,
  image: String,
  language: String
});

const ExerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  duration: String,
  steps: [String]
});

const StressDataSchema = new mongoose.Schema({
  name: { type: String, default: "default" },
  quotes: [QuoteSchema],
  songs: [SongSchema],
  podcasts: [PodcastSchema],
  exercises: [ExerciseSchema]
});

export default mongoose.model("StressData", StressDataSchema);