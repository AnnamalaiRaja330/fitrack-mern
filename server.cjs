const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch((err) => console.error('MongoDB Connection Error:', err));

// 1. Workout Schema & Model
const workoutSchema = new mongoose.Schema({
  exercise: { type: String, required: true },
  sets: { type: Number, required: true },
  reps: { type: Number, required: true },
  weight: { type: Number, required: true },
  muscleGroup: { type: String, default: 'General' },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] }
});
const Workout = mongoose.model('Workout', workoutSchema);

// 2. Protein Meal Schema & Model
const proteinSchema = new mongoose.Schema({
  food: { type: String, required: true },
  protein: { type: Number, required: true },
  calories: { type: Number, default: 0 },
  mealType: { type: String, default: 'Meal' },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] }
});
const Protein = mongoose.model('Protein', proteinSchema);

// --- WORKOUT ROUTES ---
app.get('/api/workouts', async (req, res) => {
  try {
    const workouts = await Workout.find().sort({ _id: -1 });
    res.json(workouts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/workouts', async (req, res) => {
  try {
    const newWorkout = new Workout(req.body);
    const savedWorkout = await newWorkout.save();
    res.status(201).json(savedWorkout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/workouts/:id', async (req, res) => {
  try {
    await Workout.findByIdAndDelete(req.params.id);
    res.json({ message: 'Workout deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PROTEIN ROUTES ---
app.get('/api/protein', async (req, res) => {
  try {
    const entries = await Protein.find().sort({ _id: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/protein', async (req, res) => {
  try {
    const newEntry = new Protein(req.body);
    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/protein/:id', async (req, res) => {
  try {
    await Protein.findByIdAndDelete(req.params.id);
    res.json({ message: 'Protein entry deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
