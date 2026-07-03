import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Clock } from 'lucide-react-native';
import { useTasks } from '../hooks/useTasks';
import { TaskItem } from '../components/TaskItem';
import { FilterButtons } from '../components/FilterButtons';

export default function TaskManagerScreen() {
  const { tasks, filter, setFilter, addTask, toggleTask, deleteTask, isLoaded } = useTasks();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [startTime, setStartTime] = useState<Date | undefined>();
  const [endTime, setEndTime] = useState<Date | undefined>();
  const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(null);

  const handleAddTask = async () => {
    if (newTaskTitle.trim()) {
      await addTask(newTaskTitle, startTime?.getTime(), endTime?.getTime());
      setNewTaskTitle('');
      setStartTime(undefined);
      setEndTime(undefined);
      setShowTimeOptions(false);
    }
  };

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading tasks...</Text>
      </View>
    );
  }

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }
    if (selectedDate) {
      if (activePicker === 'start') setStartTime(selectedDate);
      if (activePicker === 'end') setEndTime(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.headerTitle}>Task Manager</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            onSubmitEditing={handleAddTask}
          />
          <TouchableOpacity 
            style={styles.clockButton} 
            onPress={() => setShowTimeOptions(!showTimeOptions)}
          >
            <Clock color={showTimeOptions ? '#007AFF' : '#666'} size={24} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addButton} onPress={handleAddTask}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>

        {showTimeOptions && (
          <View style={styles.timeOptionsContainer}>
            <View style={styles.timeButtonRow}>
              <TouchableOpacity 
                style={styles.timeButton}
                onPress={() => setActivePicker('start')}
              >
                <Text style={styles.timeButtonText}>
                  {startTime ? `Start: ${startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Set Start Time'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.timeButton}
                onPress={() => setActivePicker('end')}
              >
                <Text style={styles.timeButtonText}>
                  {endTime ? `End: ${endTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Set End Time'}
                </Text>
              </TouchableOpacity>
            </View>

            {activePicker && (
              <View style={styles.pickerContainer}>
                <DateTimePicker
                  value={(activePicker === 'start' ? startTime : endTime) || new Date()}
                  mode="time"
                  display="default"
                  onChange={handleTimeChange}
                />
                {Platform.OS === 'ios' && (
                  <TouchableOpacity 
                    style={styles.doneButton}
                    onPress={() => setActivePicker(null)}
                  >
                    <Text style={styles.doneButtonText}>Done</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )}

        <FilterButtons currentFilter={filter} onFilterChange={setFilter} />

        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              task={item}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          )}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No tasks found.</Text>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 10,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginRight: 8,
  },
  clockButton: {
    padding: 8,
    marginRight: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  timeOptionsContainer: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  timeButtonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  timeButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  timeButtonText: {
    color: '#333',
    fontWeight: '500',
  },
  pickerContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  doneButton: {
    marginTop: 8,
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  doneButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
});
