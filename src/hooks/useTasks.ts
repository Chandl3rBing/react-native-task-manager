import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { scheduleTaskNotifications, cancelTaskNotifications } from '../utils/notifications';

export type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  startTime?: number;
  endTime?: number;
  notificationIds?: string[];
};

export type FilterType = 'all' | 'active' | 'completed';

const TASKS_STORAGE_KEY = '@tasks_storage';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
        if (storedTasks) {
          setTasks(JSON.parse(storedTasks));
        }
      } catch (error) {
        console.error('Failed to load tasks', error);
      } finally {
        setIsLoaded(true);
      }
    };
    loadTasks();
  }, []);

  const saveTasks = async (newTasks: Task[]) => {
    try {
      setTasks(newTasks);
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(newTasks));
    } catch (error) {
      console.error('Failed to save tasks', error);
    }
  };

  const addTask = async (title: string, startTime?: number, endTime?: number) => {
    if (!title.trim()) return;
    
    const notificationIds = await scheduleTaskNotifications(
      Date.now().toString(),
      title.trim(),
      startTime,
      endTime
    );

    const newTask: Task = {
      id: Date.now().toString(),
      title: title.trim(),
      completed: false,
      createdAt: Date.now(),
      startTime,
      endTime,
      notificationIds,
    };
    saveTasks([newTask, ...tasks]);
  };

  const toggleTask = (id: string) => {
    const newTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(newTasks);
  };

  const deleteTask = (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (taskToDelete?.notificationIds) {
      cancelTaskNotifications(taskToDelete.notificationIds);
    }
    const newTasks = tasks.filter((task) => task.id !== id);
    saveTasks(newTasks);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; // all
  });

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    filter,
    setFilter,
    addTask,
    toggleTask,
    deleteTask,
    isLoaded,
  };
}
