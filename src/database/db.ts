import * as SQLite from 'expo-sqlite';
import { Exercise, ExerciseWithSets, Workout, WorkoutSet, WorkoutWithExercises } from '../types';

let _db: SQLite.SQLiteDatabase | null = null;

const getDb = (): SQLite.SQLiteDatabase => {
  if (!_db) {
    _db = SQLite.openDatabaseSync('workout.db');
  }
  return _db;
};

export const initDatabase = (): void => {
  const db = getDb();
  db.execSync(
    `CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );`
  );
  db.execSync(
    `CREATE TABLE IF NOT EXISTS exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workout_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
    );`
  );
  db.execSync(
    `CREATE TABLE IF NOT EXISTS sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id INTEGER NOT NULL,
      set_number INTEGER NOT NULL,
      reps INTEGER,
      weight REAL,
      interval_seconds INTEGER,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );`
  );
};

export const getOrCreateTodayWorkout = (): Workout => {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  let workout = db.getFirstSync<Workout>(
    'SELECT * FROM workouts WHERE date = ?',
    today
  );

  if (!workout) {
    const result = db.runSync(
      'INSERT INTO workouts (date, created_at) VALUES (?, ?)',
      today,
      new Date().toISOString()
    );
    workout = db.getFirstSync<Workout>(
      'SELECT * FROM workouts WHERE id = ?',
      result.lastInsertRowId
    )!;
  }

  return workout;
};

export const addExercise = (workoutId: number, name: string): Exercise => {
  const db = getDb();
  const count = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM exercises WHERE workout_id = ?',
    workoutId
  );
  const orderIndex = count?.count ?? 0;

  const result = db.runSync(
    'INSERT INTO exercises (workout_id, name, order_index) VALUES (?, ?, ?)',
    workoutId,
    name,
    orderIndex
  );

  return db.getFirstSync<Exercise>(
    'SELECT * FROM exercises WHERE id = ?',
    result.lastInsertRowId
  )!;
};

export const addSet = (
  exerciseId: number,
  reps: number | null,
  weight: number | null,
  intervalSeconds: number | null
): WorkoutSet => {
  const db = getDb();
  const count = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM sets WHERE exercise_id = ?',
    exerciseId
  );
  const setNumber = (count?.count ?? 0) + 1;

  const result = db.runSync(
    'INSERT INTO sets (exercise_id, set_number, reps, weight, interval_seconds) VALUES (?, ?, ?, ?, ?)',
    exerciseId,
    setNumber,
    reps,
    weight,
    intervalSeconds
  );

  return db.getFirstSync<WorkoutSet>(
    'SELECT * FROM sets WHERE id = ?',
    result.lastInsertRowId
  )!;
};

export const getWorkoutWithExercises = (workoutId: number): WorkoutWithExercises | null => {
  const db = getDb();

  const workout = db.getFirstSync<Workout>(
    'SELECT * FROM workouts WHERE id = ?',
    workoutId
  );
  if (!workout) return null;

  const exercises = db.getAllSync<Exercise>(
    'SELECT * FROM exercises WHERE workout_id = ? ORDER BY order_index',
    workoutId
  );

  const exercisesWithSets: ExerciseWithSets[] = exercises.map(ex => {
    const sets = db.getAllSync<WorkoutSet>(
      'SELECT * FROM sets WHERE exercise_id = ? ORDER BY set_number',
      ex.id
    );
    return { ...ex, sets };
  });

  return { ...workout, exercises: exercisesWithSets };
};

export const getAllWorkouts = (): Workout[] => {
  const db = getDb();
  return db.getAllSync<Workout>('SELECT * FROM workouts ORDER BY date DESC');
};

export const deleteExercise = (exerciseId: number): void => {
  const db = getDb();
  db.runSync('DELETE FROM sets WHERE exercise_id = ?', exerciseId);
  db.runSync('DELETE FROM exercises WHERE id = ?', exerciseId);
};

export const deleteSet = (setId: number): void => {
  getDb().runSync('DELETE FROM sets WHERE id = ?', setId);
};

export const getAllExerciseNames = (): string[] => {
  const rows = getDb().getAllSync<{ name: string }>(
    'SELECT DISTINCT name FROM exercises ORDER BY name'
  );
  return rows.map(r => r.name);
};

export const getWeightDataForExercise = (
  exerciseName: string
): { date: string; maxWeight: number; totalVolume: number }[] => {
  return getDb().getAllSync<{ date: string; maxWeight: number; totalVolume: number }>(
    `SELECT
      w.date,
      MAX(s.weight) as maxWeight,
      SUM(s.weight * s.reps) as totalVolume
    FROM workouts w
    JOIN exercises e ON e.workout_id = w.id
    JOIN sets s ON s.exercise_id = e.id
    WHERE e.name = ? AND s.weight IS NOT NULL AND s.weight > 0
    GROUP BY w.date
    ORDER BY w.date ASC`,
    exerciseName
  );
};
