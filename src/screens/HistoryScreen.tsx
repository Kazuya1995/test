import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getAllWorkouts, getWorkoutWithExercises } from '../database/db';
import { Workout, WorkoutWithExercises } from '../types';

export default function HistoryScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [expandedData, setExpandedData] = useState<WorkoutWithExercises | null>(null);

  useFocusEffect(
    useCallback(() => {
      setWorkouts(getAllWorkouts());
    }, [])
  );

  const handleToggle = (workoutId: number) => {
    if (expandedId === workoutId) {
      setExpandedId(null);
      setExpandedData(null);
    } else {
      setExpandedId(workoutId);
      setExpandedData(getWorkoutWithExercises(workoutId));
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });

  if (workouts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="list-outline" size={64} color="#ccc" />
        <Text style={styles.emptyText}>記録がまだありません</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={workouts}
      keyExtractor={item => item.id.toString()}
      contentContainerStyle={styles.contentContainer}
      renderItem={({ item }) => {
        const isExpanded = expandedId === item.id;
        return (
          <View style={styles.workoutCard}>
            <TouchableOpacity style={styles.workoutHeader} onPress={() => handleToggle(item.id)}>
              <Text style={styles.dateText}>{formatDate(item.date)}</Text>
              <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#999" />
            </TouchableOpacity>

            {isExpanded && expandedData && (
              <View style={styles.expandedContent}>
                {expandedData.exercises.length === 0 ? (
                  <Text style={styles.noExerciseText}>種目なし</Text>
                ) : (
                  expandedData.exercises.map(exercise => (
                    <View key={exercise.id} style={styles.exerciseSection}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      {exercise.sets.map(set => (
                        <View key={set.id} style={styles.setRow}>
                          <Text style={styles.setNumber}>セット {set.set_number}</Text>
                          <Text style={styles.setValue}>{set.weight != null ? `${set.weight} kg` : '-'}</Text>
                          <Text style={styles.setValue}>{set.reps != null ? `${set.reps} 回` : '-'}</Text>
                          {set.interval_seconds != null && (
                            <Text style={styles.intervalValue}>休憩 {set.interval_seconds}秒</Text>
                          )}
                        </View>
                      ))}
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  emptyText: {
    marginTop: 16,
    color: '#999',
    fontSize: 16,
  },
  workoutCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  expandedContent: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 16,
    paddingTop: 12,
  },
  noExerciseText: {
    color: '#999',
    fontStyle: 'italic',
  },
  exerciseSection: {
    marginBottom: 14,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 6,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 3,
  },
  setNumber: {
    fontSize: 13,
    color: '#999',
    width: 58,
  },
  setValue: {
    fontSize: 13,
    color: '#333',
    minWidth: 60,
  },
  intervalValue: {
    fontSize: 13,
    color: '#999',
  },
});
