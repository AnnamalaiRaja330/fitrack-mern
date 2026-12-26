import { useState, useEffect } from 'react';
import axios from 'axios';

const WORKOUT_API = 'https://fitrack-mern.onrender.com/api/workouts';
const PROTEIN_API = 'https://fitrack-mern.onrender.com/api/protein';

const QUICK_FOODS = [
  { name: '3 Boiled Eggs', protein: 18, calories: 210, mealType: 'Breakfast' },
  { name: '100g Chicken Breast', protein: 31, calories: 165, mealType: 'Lunch' },
  { name: '50g Soya Chunks', protein: 26, calories: 170, mealType: 'Dinner' },
  { name: '250ml Milk + Banana', protein: 9, calories: 250, mealType: 'Snack' },
  { name: '1 Scoop Whey / Oats', protein: 24, calories: 130, mealType: 'Post-Workout' },
];

function App() {
  const [activeTab, setActiveTab] = useState('protein'); // 'workouts' or 'protein'

  // Workout States
  const [workouts, setWorkouts] = useState([]);
  const [exercise, setExercise] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('Chest');

  // Protein States
  const [proteinLogs, setProteinLogs] = useState([]);
  const [food, setFood] = useState('');
  const [proteinGrams, setProteinGrams] = useState('');
  const [calories, setCalories] = useState('');
  const [mealType, setMealType] = useState('Breakfast');
  const [dailyGoal, setDailyGoal] = useState(140);

  const today = new Date().toISOString().split('T')[0];

  // Fetch both datasets
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [wRes, pRes] = await Promise.all([
          axios.get(WORKOUT_API),
          axios.get(PROTEIN_API),
        ]);
        setWorkouts(wRes.data);
        setProteinLogs(pRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    fetchAll();
  }, []);

  // Workout Handlers
  const handleAddWorkout = async (e) => {
    e.preventDefault();
    if (!exercise || !sets || !reps || !weight) return;
    try {
      const res = await axios.post(WORKOUT_API, {
        exercise,
        sets: Number(sets),
        reps: Number(reps),
        weight: Number(weight),
        muscleGroup,
      });
      setWorkouts([res.data, ...workouts]);
      setExercise('');
      setSets('');
      setReps('');
      setWeight('');
    } catch (err) {
      alert('Backend server running-aa nu check pannunga.');
    }
  };

  const handleDeleteWorkout = async (id) => {
    try {
      await axios.delete(`${WORKOUT_API}/${id}`);
      setWorkouts(workouts.filter((w) => w._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Protein Handlers
  const saveProteinEntry = async (entryData) => {
    try {
      const res = await axios.post(PROTEIN_API, entryData);
      setProteinLogs([res.data, ...proteinLogs]);
    } catch (err) {
      alert('Failed to save protein log. Backend restarted-aa nu check pannunga.');
    }
  };

  const handleAddProtein = async (e) => {
    e.preventDefault();
    if (!food || !proteinGrams) return;
    await saveProteinEntry({
      food,
      protein: Number(proteinGrams),
      calories: Number(calories) || 0,
      mealType,
    });
    setFood('');
    setProteinGrams('');
    setCalories('');
  };

  const handleQuickAdd = (item) => {
    saveProteinEntry({
      food: item.name,
      protein: item.protein,
      calories: item.calories,
      mealType: item.mealType,
    });
  };

  const handleDeleteProtein = async (id) => {
    try {
      await axios.delete(`${PROTEIN_API}/${id}`);
      setProteinLogs(proteinLogs.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Today's Totals
  const todaysProteinLogs = proteinLogs.filter((item) => item.date === today);
  const totalProteinToday = todaysProteinLogs.reduce((sum, item) => sum + item.protein, 0);
  const totalCaloriesToday = todaysProteinLogs.reduce((sum, item) => sum + (item.calories || 0), 0);
  const progressPercent = Math.min(Math.round((totalProteinToday / dailyGoal) * 100), 100);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>💪 FitTrack MERN</h1>
        <p style={styles.subtitle}>Workout & Daily Protein Tracker • MongoDB Cloud</p>

        {/* Tab Switcher */}
        <div style={styles.tabContainer}>
          <button
            onClick={() => setActiveTab('protein')}
            style={activeTab === 'protein' ? styles.activeTab : styles.tab}
          >
            🥩 Daily Protein
          </button>
          <button
            onClick={() => setActiveTab('workouts')}
            style={activeTab === 'workouts' ? styles.activeTab : styles.tab}
          >
            🏋️ Gym Workouts
          </button>
        </div>

        {/* TAB 1: DAILY PROTEIN TRACKER */}
        {activeTab === 'protein' && (
          <div>
            {/* Progress Box */}
            <div style={styles.progressCard}>
              <div style={styles.progressHeader}>
                <span>
                  Today: <strong style={{ color: '#38bdf8', fontSize: '20px' }}>{totalProteinToday}g</strong> / {dailyGoal}g
                </span>
                <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                  {totalCaloriesToday} kcal • {progressPercent}%
                </span>
              </div>

              <div style={styles.progressBarBg}>
                <div
                  style={{
                    ...styles.progressBarFill,
                    width: `${progressPercent}%`,
                    backgroundColor: totalProteinToday >= dailyGoal ? '#22c55e' : '#0ea5e9',
                  }}
                />
              </div>

              <div style={styles.goalRow}>
                <label style={{ fontSize: '12px', color: '#94a3b8' }}>Daily Target (g):</label>
                <input
                  type="number"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value) || 1)}
                  style={styles.goalInput}
                />
              </div>
            </div>

            {/* Quick Add Chips */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
                ⚡ One-Tap Quick Add:
              </div>
              <div style={styles.chipWrap}>
                {QUICK_FOODS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickAdd(item)}
                    style={styles.chip}
                  >
                    + {item.name} ({item.protein}g)
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Food Form */}
            <form onSubmit={handleAddProtein} style={styles.form}>
              <input
                type="text"
                placeholder="Food / Meal (e.g., 4 Egg Omelette)"
                value={food}
                onChange={(e) => setFood(e.target.value)}
                style={styles.input}
                required
              />

              <div style={styles.row}>
                <input
                  type="number"
                  placeholder="Protein (g)"
                  value={proteinGrams}
                  onChange={(e) => setProteinGrams(e.target.value)}
                  style={styles.input}
                  required
                />
                <input
                  type="number"
                  placeholder="Calories (opt)"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  style={styles.input}
                />
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  style={styles.input}
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Snack">Snack</option>
                  <option value="Post-Workout">Post-Workout</option>
                  <option value="Dinner">Dinner</option>
                </select>
              </div>

              <button type="submit" style={styles.addBtn}>
                + Log Protein Meal
              </button>
            </form>

            <h2 style={styles.sectionTitle}>
              Today's Meals ({todaysProteinLogs.length})
            </h2>

            {todaysProteinLogs.length === 0 ? (
              <p style={styles.emptyText}>No meals logged today. Tap a quick-add button above!</p>
            ) : (
              <div style={styles.list}>
                {todaysProteinLogs.map((item) => (
                  <div key={item._id} style={styles.listItem}>
                    <div>
                      <div style={styles.itemTitle}>
                        {item.food} <span style={styles.badge}>{item.mealType}</span>
                      </div>
                      <div style={styles.details}>
                        <strong style={{ color: '#38bdf8' }}>{item.protein}g Protein</strong>
                        {item.calories > 0 ? ` • ${item.calories} kcal` : ''} • {item.date}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteProtein(item._id)}
                      style={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: GYM WORKOUTS */}
        {activeTab === 'workouts' && (
          <div>
            <form onSubmit={handleAddWorkout} style={styles.form}>
              <input
                type="text"
                placeholder="Exercise (e.g., Bench Press)"
                value={exercise}
                onChange={(e) => setExercise(e.target.value)}
                style={styles.input}
                required
              />

              <select
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value)}
                style={styles.input}
              >
                <option value="Chest">Chest</option>
                <option value="Back">Back</option>
                <option value="Shoulders">Shoulders</option>
                <option value="Biceps">Biceps</option>
                <option value="Triceps">Triceps</option>
                <option value="Legs">Legs</option>
                <option value="Abs">Abs</option>
              </select>

              <div style={styles.row}>
                <input
                  type="number"
                  placeholder="Sets"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  style={styles.input}
                  required
                />
                <input
                  type="number"
                  placeholder="Reps"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  style={styles.input}
                  required
                />
                <input
                  type="number"
                  placeholder="Weight (kg)"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>

              <button type="submit" style={styles.addBtn}>
                + Add Workout
              </button>
            </form>

            <h2 style={styles.sectionTitle}>
              Logged Workouts ({workouts.length})
            </h2>

            {workouts.length === 0 ? (
              <p style={styles.emptyText}>No workouts logged yet. Start adding!</p>
            ) : (
              <div style={styles.list}>
                {workouts.map((item) => (
                  <div key={item._id} style={styles.listItem}>
                    <div>
                      <div style={styles.itemTitle}>
                        {item.exercise} <span style={styles.badge}>{item.muscleGroup}</span>
                      </div>
                      <div style={styles.details}>
                        {item.sets} Sets × {item.reps} Reps • <strong>{item.weight} kg</strong> • {item.date}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteWorkout(item._id)}
                      style={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    padding: '28px 16px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    display: 'flex',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: '580px',
    backgroundColor: '#1e293b',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
    height: 'fit-content',
  },
  title: {
    margin: 0,
    fontSize: '26px',
    textAlign: 'center',
    color: '#38bdf8',
  },
  subtitle: {
    margin: '6px 0 18px',
    textAlign: 'center',
    fontSize: '13px',
    color: '#94a3b8',
  },
  tabContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    backgroundColor: '#0f172a',
    padding: '6px',
    borderRadius: '10px',
    marginBottom: '20px',
  },
  tab: {
    padding: '10px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  activeTab: {
    padding: '10px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0ea5e9',
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: '14px',
    cursor: 'pointer',
  },
  progressCard: {
    backgroundColor: '#0f172a',
    padding: '16px',
    borderRadius: '10px',
    border: '1px solid #334155',
    marginBottom: '16px',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '10px',
  },
  progressBarBg: {
    width: '100%',
    height: '12px',
    backgroundColor: '#1e293b',
    borderRadius: '999px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.3s ease',
    borderRadius: '999px',
  },
  goalRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: '8px',
    marginTop: '10px',
  },
  goalInput: {
    width: '65px',
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid #334155',
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    fontSize: '13px',
    textAlign: 'center',
  },
  chipWrap: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  chip: {
    backgroundColor: '#0f172a',
    color: '#38bdf8',
    border: '1px solid #0284c7',
    borderRadius: '20px',
    padding: '5px 11px',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '10px',
  },
  input: {
    padding: '11px 12px',
    borderRadius: '8px',
    border: '1px solid #334155',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  addBtn: {
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0ea5e9',
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: '15px',
    cursor: 'pointer',
    marginTop: '4px',
  },
  sectionTitle: {
    marginTop: '24px',
    marginBottom: '12px',
    fontSize: '17px',
    borderBottom: '1px solid #334155',
    paddingBottom: '8px',
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: '14px',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  listItem: {
    backgroundColor: '#0f172a',
    padding: '14px',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '1px solid #334155',
  },
  itemTitle: {
    fontWeight: 'bold',
    fontSize: '15px',
    marginBottom: '4px',
  },
  badge: {
    fontSize: '11px',
    backgroundColor: '#0284c7',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '12px',
    marginLeft: '6px',
  },
  details: {
    fontSize: '13px',
    color: '#cbd5e1',
  },
  deleteBtn: {
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '7px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
  },
};

export default App;
