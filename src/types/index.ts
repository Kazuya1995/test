export interface Workout {
  id: number;
  date: string;
  created_at: string;
}

export interface Exercise {
  id: number;
  workout_id: number;
  name: string;
  order_index: number;
}

export interface WorkoutSet {
  id: number;
  exercise_id: number;
  set_number: number;
  reps: number | null;
  weight: number | null;
  interval_seconds: number | null;
}

export interface ExerciseWithSets extends Exercise {
  sets: WorkoutSet[];
}

export interface WorkoutWithExercises extends Workout {
  exercises: ExerciseWithSets[];
}
