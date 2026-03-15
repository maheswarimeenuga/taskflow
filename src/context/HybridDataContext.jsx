// src/context/HybridDataContext.jsx - FIXED VERSION
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const HybridDataContext = createContext();

export function useHybridData() {
  const context = useContext(HybridDataContext);
  if (!context) {
    throw new Error('useHybridData must be used within a HybridDataProvider');
  }
  return context;
}

export function HybridDataProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [userStats, setUserStats] = useState({
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    productivityScore: 8.2,
    avgCompletionTime: 2.4,
    focusSessions: 67,
    completedToday: 0,
    todaysTotalTasks: 0
  });
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState('connected');

  // Load initial data from localStorage
  useEffect(() => {
    const loadInitialData = () => {
      try {
        const savedTasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
        const savedEvents = JSON.parse(localStorage.getItem('taskflow_events')) || [];
        const savedStats = JSON.parse(localStorage.getItem('taskflow_stats')) || {};
        
        // Ensure all tasks have proper structure
        const processedTasks = savedTasks.map(task => ({
          ...task,
          id: task.id || Date.now() + Math.random(),
          dueDate: task.dueDate || task.date || new Date().toISOString().split('T')[0],
          status: task.status || 'pending',
          updatedAt: task.updatedAt || new Date().toISOString()
        }));
        
        setTasks(processedTasks);
        setEvents(savedEvents);
        setUserStats(prev => ({ ...prev, ...savedStats }));
        
        // Simulate backend connection
        setTimeout(() => {
          setBackendStatus('connected');
          setLoading(false);
        }, 1000);
        
      } catch (error) {
        console.error('Error loading data:', error);
        setLoading(false);
        setBackendStatus('disconnected');
      }
    };

    loadInitialData();
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
      localStorage.setItem('taskflow_events', JSON.stringify(events));
      localStorage.setItem('taskflow_stats', JSON.stringify(userStats));
    }
  }, [tasks, events, userStats, loading]);

  // Update stats when tasks change
  useEffect(() => {
    if (!loading && tasks.length > 0) {
      const completedTasks = tasks.filter(task => task.status === 'done').length;
      const pendingTasks = tasks.filter(task => task.status === 'pending').length;
      const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
      const overdueTasks = tasks.filter(task => {
        if (!task.dueDate || task.status === 'done') return false;
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return dueDate < today;
      }).length;

      const today = new Date().toISOString().split('T')[0];
      const todaysTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate).toISOString().split('T')[0] === today
      );
      const completedToday = todaysTasks.filter(task => task.status === 'done').length;

      setUserStats(prev => ({
        ...prev,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        completedToday,
        todaysTotalTasks: todaysTasks.length
      }));
    }
  }, [tasks, loading]);

  // Task functions
  const addTask = (taskData) => {
    const newTask = {
      id: Date.now(),
      ...taskData,
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  };

  const updateTask = (id, updates) => {
    setTasks(prev => prev.map(task => 
      task.id === id 
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const toggleTaskComplete = (id) => {
    setTasks(prev => prev.map(task => 
      task.id === id 
        ? { 
            ...task, 
            status: task.status === 'done' ? 'pending' : 'done',
            updatedAt: new Date().toISOString()
          }
        : task
    ));
  };

  // Event functions
  const addEvent = (eventData) => {
    const newEvent = {
      id: Date.now(),
      ...eventData,
      createdAt: new Date().toISOString()
    };
    setEvents(prev => [newEvent, ...prev]);
    return newEvent;
  };

  const updateEvent = (id, updates) => {
    setEvents(prev => prev.map(event => 
      event.id === id 
        ? { ...event, ...updates }
        : event
    ));
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  };

  // Refresh tasks (simulate backend sync)
  const refreshTasks = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setBackendStatus('connected');
    } catch (error) {
      setBackendStatus('disconnected');
    } finally {
      setLoading(false);
    }
  };

  const value = {
    tasks,
    events,
    userStats,
    loading,
    backendStatus,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    addEvent,
    updateEvent,
    deleteEvent,
    refreshTasks
  };

  return (
    <HybridDataContext.Provider value={value}>
      {children}
    </HybridDataContext.Provider>
  );
}