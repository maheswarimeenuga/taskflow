// src/context/BackendDataContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api'; // Your backend URL

const BackendDataContext = createContext();

export function useBackendData() {
  const context = useContext(BackendDataContext);
  if (!context) {
    throw new Error('useBackendData must be used within a BackendDataProvider');
  }
  return context;
}

export function BackendDataProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState('checking');

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        setBackendStatus('connected');
      } else {
        setBackendStatus('disconnected');
        console.error('Failed to fetch tasks from backend');
      }
    } catch (error) {
      setBackendStatus('disconnected');
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task to backend
  const addTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...task,
          status: task.status || 'pending',
          priority: task.priority || 'medium',
        }),
      });

      if (response.ok) {
        const savedTask = await response.json();
        setTasks(prev => [savedTask, ...prev]);
        return savedTask;
      } else {
        throw new Error('Failed to save task to backend');
      }
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  };

  // Update task in backend
  const updateTask = async (id, updates) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(prev => prev.map(task => 
          task._id === id ? updatedTask : task
        ));
        return updatedTask;
      } else {
        throw new Error('Failed to update task');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  };

  // Delete task from backend
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTasks(prev => prev.filter(task => task._id !== id));
        return true;
      } else {
        throw new Error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  };

  // Toggle task completion
  const toggleTaskComplete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${id}/toggle`, {
        method: 'PATCH',
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(prev => prev.map(task => 
          task._id === id ? updatedTask : task
        ));
        return updatedTask;
      } else {
        throw new Error('Failed to toggle task');
      }
    } catch (error) {
      console.error('Error toggling task:', error);
      throw error;
    }
  };

  const value = {
    tasks,
    loading,
    backendStatus,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    refreshTasks: fetchTasks,
  };

  return (
    <BackendDataContext.Provider value={value}>
      {children}
    </BackendDataContext.Provider>
  );
}