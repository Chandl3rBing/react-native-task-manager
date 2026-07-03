import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task } from '../hooks/useTasks';
import { Check, Trash2, Clock } from 'lucide-react-native';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const renderTime = (timestamp?: number, label?: string) => {
    if (!timestamp) return null;
    const date = new Date(timestamp);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return (
      <View style={styles.timeBadge}>
        <Clock size={12} color="#666" />
        <Text style={styles.timeText}>{label}: {timeStr}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={[styles.checkbox, task.completed && styles.checkboxCompleted]} 
        onPress={() => onToggle(task.id)}
      >
        {task.completed && <Check size={16} color="white" />}
      </TouchableOpacity>
      
      <View style={styles.contentContainer}>
        <Text style={[styles.title, task.completed && styles.titleCompleted]}>
          {task.title}
        </Text>
        
        {(task.startTime || task.endTime) && (
          <View style={styles.timesContainer}>
            {renderTime(task.startTime, 'Start')}
            {renderTime(task.endTime, 'End')}
          </View>
        )}
      </View>

      <TouchableOpacity onPress={() => onDelete(task.id)} style={styles.deleteButton}>
        <Trash2 size={20} color="#ff4444" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxCompleted: {
    backgroundColor: '#007AFF',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    color: '#333333',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999999',
  },
  timesContainer: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 8,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
});
