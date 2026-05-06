import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { getAllExerciseNames, getWeightDataForExercise } from '../database/db';

const screenWidth = Dimensions.get('window').width;

type ChartEntry = { date: string; maxWeight: number; totalVolume: number };

export default function GraphScreen() {
  const [exerciseNames, setExerciseNames] = useState<string[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartEntry[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  const loadData = useCallback((name?: string | null) => {
    const names = getAllExerciseNames();
    setExerciseNames(names);
    const target = name !== undefined ? name : (names.length > 0 ? names[0] : null);
    if (target) {
      setSelectedExercise(target);
      setChartData(getWeightDataForExercise(target));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(selectedExercise);
    }, [selectedExercise, loadData])
  );

  const handleSelect = (name: string) => {
    setSelectedExercise(name);
    setChartData(getWeightDataForExercise(name));
    setShowPicker(false);
  };

  if (exerciseNames.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="stats-chart-outline" size={64} color="#ccc" />
        <Text style={styles.emptyText}>記録するとグラフが表示されます</Text>
      </View>
    );
  }

  const hasEnoughData = chartData.length >= 2;
  const maxWeight = chartData.length > 0 ? Math.max(...chartData.map(d => d.maxWeight)) : 0;
  const latestWeight = chartData.length > 0 ? chartData[chartData.length - 1].maxWeight : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.sectionLabel}>種目を選択</Text>
      <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(v => !v)}>
        <Text style={styles.pickerText}>{selectedExercise ?? '選択してください'}</Text>
        <Ionicons name={showPicker ? 'chevron-up' : 'chevron-down'} size={20} color="#666" />
      </TouchableOpacity>

      {showPicker && (
        <View style={styles.dropdownList}>
          {exerciseNames.map(name => (
            <TouchableOpacity
              key={name}
              style={[styles.dropdownItem, name === selectedExercise && styles.selectedItem]}
              onPress={() => handleSelect(name)}
            >
              <Text style={[styles.dropdownText, name === selectedExercise && styles.selectedText]}>
                {name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {selectedExercise && (
        <>
          <Text style={styles.chartTitle}>最大重量の推移 (kg)</Text>

          {hasEnoughData ? (
            <LineChart
              data={{
                labels: chartData.map(d => d.date.slice(5)),
                datasets: [{ data: chartData.map(d => d.maxWeight) }],
              }}
              width={screenWidth - 32}
              height={220}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(255, 107, 53, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
                propsForDots: { r: '5', strokeWidth: '2', stroke: '#FF6B35' },
              }}
              bezier
              style={styles.chart}
            />
          ) : (
            <View style={styles.noDataBox}>
              <Ionicons name="trending-up-outline" size={40} color="#ddd" />
              <Text style={styles.noDataText}>
                {chartData.length === 0
                  ? 'このデータがありません'
                  : 'グラフには2回以上の記録が必要です'}
              </Text>
            </View>
          )}

          {chartData.length > 0 && (
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>統計</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{maxWeight.toFixed(1)} kg</Text>
                  <Text style={styles.statLabel}>最大重量</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{chartData.length} 回</Text>
                  <Text style={styles.statLabel}>セッション数</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{latestWeight.toFixed(1)} kg</Text>
                  <Text style={styles.statLabel}>最新重量</Text>
                </View>
              </View>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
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
  sectionLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedItem: {
    backgroundColor: '#fff5f2',
  },
  dropdownText: {
    fontSize: 15,
    color: '#333',
  },
  selectedText: {
    color: '#FF6B35',
    fontWeight: '600',
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginTop: 24,
    marginBottom: 12,
  },
  chart: {
    borderRadius: 12,
  },
  noDataBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  noDataText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#f0f0f0',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
});
