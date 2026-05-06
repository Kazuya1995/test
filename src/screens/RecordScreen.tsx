import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  getOrCreateTodayWorkout,
  getWorkoutWithExercises,
  addExercise,
  addSet,
  deleteExercise,
  deleteSet,
} from '../database/db';
import { WorkoutWithExercises } from '../types';

export default function RecordScreen() {
  const [workout, setWorkout] = useState<WorkoutWithExercises | null>(null);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [showAddSetModal, setShowAddSetModal] = useState(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);
  const [exerciseName, setExerciseName] = useState('');
  const [repsInput, setRepsInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [intervalInput, setIntervalInput] = useState('');

  const loadWorkout = useCallback(() => {
    const todayWorkout = getOrCreateTodayWorkout();
    setWorkout(getWorkoutWithExercises(todayWorkout.id));
  }, []);

  useFocusEffect(loadWorkout);

  const handleAddExercise = () => {
    if (!exerciseName.trim() || !workout) return;
    addExercise(workout.id, exerciseName.trim());
    setExerciseName('');
    setShowAddExerciseModal(false);
    loadWorkout();
  };

  const handleAddSet = () => {
    if (!selectedExerciseId) return;
    addSet(
      selectedExerciseId,
      repsInput ? parseInt(repsInput, 10) : null,
      weightInput ? parseFloat(weightInput) : null,
      intervalInput ? parseInt(intervalInput, 10) : null
    );
    setRepsInput('');
    setWeightInput('');
    setIntervalInput('');
    setShowAddSetModal(false);
    loadWorkout();
  };

  const handleDeleteExercise = (exerciseId: number) => {
    Alert.alert('削除確認', 'この種目を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: () => {
          deleteExercise(exerciseId);
          loadWorkout();
        },
      },
    ]);
  };

  const handleDeleteSet = (setId: number) => {
    deleteSet(setId);
    loadWorkout();
  };

  const today = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.dateText}>{today}</Text>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {!workout?.exercises.length ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="barbell-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>種目を追加して記録を始めよう</Text>
          </View>
        ) : (
          workout.exercises.map(exercise => (
            <View key={exercise.id} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <TouchableOpacity onPress={() => handleDeleteExercise(exercise.id)}>
                  <Ionicons name="trash-outline" size={20} color="#ff4444" />
                </TouchableOpacity>
              </View>

              {exercise.sets.length > 0 && (
                <View style={styles.setsHeader}>
                  <Text style={styles.setHeaderText}>セット</Text>
                  <Text style={styles.setHeaderText}>重量(kg)</Text>
                  <Text style={styles.setHeaderText}>回数</Text>
                  <Text style={styles.setHeaderText}>休憩(秒)</Text>
                  <Text style={[styles.setHeaderText, { flex: 0.5 }]}></Text>
                </View>
              )}

              {exercise.sets.map(set => (
                <View key={set.id} style={styles.setRow}>
                  <Text style={styles.setText}>{set.set_number}</Text>
                  <Text style={styles.setText}>{set.weight ?? '-'}</Text>
                  <Text style={styles.setText}>{set.reps ?? '-'}</Text>
                  <Text style={styles.setText}>{set.interval_seconds ?? '-'}</Text>
                  <TouchableOpacity
                    style={{ flex: 0.5, alignItems: 'center' }}
                    onPress={() => handleDeleteSet(set.id)}
                  >
                    <Ionicons name="close-circle-outline" size={18} color="#ccc" />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity
                style={styles.addSetButton}
                onPress={() => {
                  setSelectedExerciseId(exercise.id);
                  setShowAddSetModal(true);
                }}
              >
                <Ionicons name="add" size={16} color="#FF6B35" />
                <Text style={styles.addSetButtonText}>セットを追加</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.addExerciseButton}
        onPress={() => setShowAddExerciseModal(true)}
      >
        <Ionicons name="add" size={24} color="#fff" />
        <Text style={styles.addExerciseButtonText}>種目を追加</Text>
      </TouchableOpacity>

      {/* 種目追加モーダル */}
      <Modal
        visible={showAddExerciseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddExerciseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>種目を追加</Text>
            <TextInput
              style={styles.textInput}
              placeholder="種目名（例：ベンチプレス）"
              value={exerciseName}
              onChangeText={setExerciseName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleAddExercise}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setExerciseName('');
                  setShowAddExerciseModal(false);
                }}
              >
                <Text style={styles.cancelButtonText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddExercise}
              >
                <Text style={styles.confirmButtonText}>追加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* セット追加モーダル */}
      <Modal
        visible={showAddSetModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddSetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>セットを追加</Text>
            <TextInput
              style={styles.textInput}
              placeholder="重量 (kg)"
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              autoFocus
            />
            <TextInput
              style={styles.textInput}
              placeholder="回数"
              value={repsInput}
              onChangeText={setRepsInput}
              keyboardType="number-pad"
            />
            <TextInput
              style={styles.textInput}
              placeholder="インターバル (秒) ※任意"
              value={intervalInput}
              onChangeText={setIntervalInput}
              keyboardType="number-pad"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setRepsInput('');
                  setWeightInput('');
                  setIntervalInput('');
                  setShowAddSetModal(false);
                }}
              >
                <Text style={styles.cancelButtonText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddSet}
              >
                <Text style={styles.confirmButtonText}>追加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    padding: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    marginTop: 16,
    color: '#999',
    fontSize: 16,
  },
  exerciseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  setsHeader: {
    flexDirection: 'row',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 4,
  },
  setHeaderText: {
    flex: 1,
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  setText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
  },
  addSetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#FF6B35',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addSetButtonText: {
    color: '#FF6B35',
    marginLeft: 4,
    fontSize: 14,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  addExerciseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fafafa',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  confirmButton: {
    backgroundColor: '#FF6B35',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
