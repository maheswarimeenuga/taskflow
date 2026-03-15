// src/hooks/useAnalytics.js
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

export function useAnalytics() {
  const [weeklyAnalytics, setWeeklyAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchWeeklyAnalytics = async () => {
    if (!user) {
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/analytics/weekly`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setWeeklyAnalytics(data.data);
      } else {
        throw new Error(data.error || 'Failed to fetch analytics');
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.message);
      
      // Fallback: Generate analytics from local tasks if backend fails
      const localTasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
      if (localTasks.length > 0) {
        const fallbackData = generateFallbackAnalytics(localTasks);
        setWeeklyAnalytics(fallbackData);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateFallbackAnalytics = (tasks) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const result = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      const dayName = dayNames[date.getDay()];
      
      // Count completed tasks for this day
      const completedTasks = tasks.filter(task => {
        if (task.status !== 'done' || !task.updatedAt) return false;
        const taskDate = new Date(task.updatedAt).toISOString().split('T')[0];
        return taskDate === dateStr;
      }).length;
      
      // Count total tasks due on this day
      const totalTasks = tasks.filter(task => {
        if (!task.dueDate) return false;
        const taskDueDate = new Date(task.dueDate).toISOString().split('T')[0];
        return taskDueDate === dateStr;
      }).length;

      result.push({
        day: dayName,
        date: dateStr,
        tasksCompleted: completedTasks,
        totalTasks: Math.max(totalTasks, completedTasks), // Ensure at least completed tasks
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        isToday: i === 6,
      });
    }

    return result;
  };

  useEffect(() => {
    fetchWeeklyAnalytics();
    
    // Refresh analytics every 5 minutes
    const interval = setInterval(fetchWeeklyAnalytics, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  const refreshAnalytics = () => {
    fetchWeeklyAnalytics();
  };

  return {
    weeklyAnalytics,
    loading,
    error,
    refreshAnalytics,
  };
}