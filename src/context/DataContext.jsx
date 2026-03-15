// src/context/DataContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

export function DataProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const loadInitialData = () => {
      // Load from localStorage or use defaults
      const savedTasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || getDefaultTasks();
      const savedEvents = JSON.parse(localStorage.getItem('taskflow_events')) || getDefaultEvents();
      const savedStats = JSON.parse(localStorage.getItem('taskflow_stats')) || getDefaultStats();
      
      // Ensure all tasks have proper due dates
      const processedTasks = savedTasks.map(task => ({
        ...task,
        // Ensure dueDate exists (use date field if dueDate doesn't exist)
        dueDate: task.dueDate || task.date || new Date().toISOString().split('T')[0]
      }));
      
      setTasks(processedTasks);
      setEvents(savedEvents);
      setUserStats(savedStats);
      setLoading(false);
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

  // Update stats whenever tasks change
  useEffect(() => {
    if (!loading) {
      updateStats();
    }
  }, [tasks, loading]);

  // Check for tasks that should become due today
  useEffect(() => {
    if (!loading && tasks.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const hasTasksNeedingUpdate = tasks.some(task => {
        const taskDate = task.date ? new Date(task.date).toISOString().split('T')[0] : null;
        return taskDate && taskDate === today && (!task.dueDate || task.dueDate !== today);
      });

      if (hasTasksNeedingUpdate) {
        setTasks(prev => prev.map(task => {
          const taskDate = task.date ? new Date(task.date).toISOString().split('T')[0] : null;
          if (taskDate && taskDate === today && (!task.dueDate || task.dueDate !== today)) {
            return { ...task, dueDate: today };
          }
          return task;
        }));
      }
    }
  }, [loading, tasks]);

  // Task functions
  const addTask = (task) => {
    const today = new Date().toISOString().split('T')[0];
    const newTask = {
      id: Date.now(),
      ...task,
      // Ensure dueDate is properly set (use provided dueDate or default to today)
      dueDate: task.dueDate || today,
      // Store the creation date
      date: task.date || today,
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
  const addEvent = (event) => {
    const newEvent = {
      id: Date.now(),
      ...event,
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

  // Stats function
  const updateStats = () => {
    if (tasks.length === 0) return;

    const today = new Date().toISOString().split('T')[0];
    
    // Get tasks scheduled for today (based on dueDate)
    const todaysTasks = tasks.filter(task => 
      task.dueDate && new Date(task.dueDate).toISOString().split('T')[0] === today
    );
    
    const completedToday = todaysTasks.filter(task => task.status === 'done').length;
    const completedTasks = tasks.filter(task => task.status === 'done').length;
    const pendingTasks = tasks.filter(task => task.status === 'pending' || task.status === 'in-progress').length;
    
    const overdueTasks = tasks.filter(task => {
      if (!task.dueDate || task.status === 'done') return false;
      const dueDate = new Date(task.dueDate);
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      return dueDate < todayDate;
    }).length;

    const productivityScore = calculateProductivityScore(tasks);
    const avgCompletionTime = calculateAvgCompletionTime(tasks);
    const focusSessions = calculateFocusSessions(tasks);

    setUserStats(prev => ({
      ...prev,
      completedTasks,
      pendingTasks,
      overdueTasks,
      productivityScore,
      avgCompletionTime,
      focusSessions,
      // Add today-specific stats
      completedToday,
      todaysTotalTasks: todaysTasks.length,
      lastUpdated: new Date().toISOString()
    }));
  };

  // Helper functions
  const calculateProductivityScore = (taskList) => {
    if (taskList.length === 0) return 8.0;
    const completed = taskList.filter(t => t.status === 'done').length;
    const total = taskList.length;
    const baseScore = (completed / total) * 10;
    // Add some random variation to make it interesting
    const randomVariation = (Math.random() * 2) - 1; // -1 to +1
    return Math.min(10, Math.max(5, baseScore + randomVariation + 5)).toFixed(1);
  };

  const calculateAvgCompletionTime = (taskList) => {
    const completedTasks = taskList.filter(t => 
      t.status === 'done' && t.createdAt && t.updatedAt
    );
    
    if (completedTasks.length === 0) return 2.4;
    
    const totalTime = completedTasks.reduce((sum, task) => {
      const start = new Date(task.createdAt);
      const end = new Date(task.updatedAt);
      return sum + (end - start) / (1000 * 60 * 60); // Convert to hours
    }, 0);
    
    return (totalTime / completedTasks.length).toFixed(1);
  };

  const calculateFocusSessions = (taskList) => {
    // Calculate based on task activity
    const completedToday = taskList.filter(task => {
      if (task.status !== 'done' || !task.updatedAt) return false;
      const updatedDate = new Date(task.updatedAt);
      const today = new Date();
      return updatedDate.toDateString() === today.toDateString();
    }).length;
    
    // Base sessions on today's activity plus some historical data
    const baseSessions = Math.floor(completedToday * 2.5) + 45;
    return Math.min(99, Math.max(10, baseSessions));
  };

  // Get tasks scheduled for a specific date
  const getTasksForDate = (date) => {
    const dateString = new Date(date).toISOString().split('T')[0];
    return tasks.filter(task => 
      task.dueDate && new Date(task.dueDate).toISOString().split('T')[0] === dateString
    );
  };

  // Default data
  const getDefaultTasks = () => [
    {
      id: 1,
      title: "Design new dashboard layout",
      description: "Create modern UI for dashboard with dark/light mode support",
      date: "2025-10-15",
      dueDate: "2025-10-20",
      assignee: "John Doe",
      status: "in-progress",
      priority: "high",
      category: "Design",
      createdAt: "2025-10-10T10:00:00Z",
      updatedAt: "2025-10-14T16:30:00Z"
    },
    {
      id: 2,
      title: "Update user documentation",
      description: "Update API documentation with new endpoints and examples",
      date: "2025-10-12",
      dueDate: "2025-10-15",
      assignee: "Jane Smith",
      status: "done",
      priority: "medium",
      category: "Documentation",
      createdAt: "2025-10-08T14:30:00Z",
      updatedAt: "2025-10-12T16:45:00Z"
    },
    {
      id: 3,
      title: "Fix authentication bug",
      description: "Fix JWT token expiration issue in mobile app",
      date: "2025-10-10",
      dueDate: "2025-10-11",
      assignee: "Mike Johnson",
      status: "overdue",
      priority: "high",
      category: "Development",
      createdAt: "2025-10-05T09:15:00Z",
      updatedAt: "2025-10-10T18:30:00Z"
    },
    {
      id: 4,
      title: "Conduct user research",
      description: "Interview 5 users for feedback on new features",
      date: "2025-10-20",
      dueDate: "2025-10-25",
      assignee: "Sarah Wilson",
      status: "in-progress",
      priority: "low",
      category: "Research",
      createdAt: "2025-10-15T11:20:00Z",
      updatedAt: "2025-10-18T14:15:00Z"
    },
    {
      id: 5,
      title: "Optimize database queries",
      description: "Improve query performance for analytics dashboard",
      date: "2025-10-18",
      dueDate: "2025-10-22",
      assignee: "Alex Brown",
      status: "pending",
      priority: "medium",
      category: "Development",
      createdAt: "2025-10-18T13:45:00Z",
      updatedAt: "2025-10-18T13:45:00Z"
    },
    {
      id: 6,
      title: "Prepare quarterly report",
      description: "Compile data and create presentation for stakeholders",
      date: "2025-10-25",
      dueDate: "2025-10-30",
      assignee: "John Doe",
      status: "pending",
      priority: "high",
      category: "Reporting",
      createdAt: "2025-10-20T09:00:00Z",
      updatedAt: "2025-10-20T09:00:00Z"
    },
    // Add some tasks scheduled for today
    {
      id: 7,
      title: "Team meeting preparation",
      description: "Prepare agenda and materials for team meeting",
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date().toISOString().split('T')[0],
      assignee: "You",
      status: "pending",
      priority: "medium",
      category: "Meeting",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 8,
      title: "Review project milestones",
      description: "Check progress against project milestones",
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date().toISOString().split('T')[0],
      assignee: "You",
      status: "pending",
      priority: "high",
      category: "Review",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const getDefaultEvents = () => [
    {
      id: 1,
      title: "Team Standup",
      description: "Daily team sync meeting",
      date: new Date().toISOString().split('T')[0],
      time: "10:00 AM",
      type: "meeting",
      attendees: ["John", "Jane", "Mike", "Sarah", "Alex"],
      location: "Conference Room A"
    },
    {
      id: 2,
      title: "Project Review",
      description: "Q3 Project review with stakeholders",
      date: "2025-10-15",
      time: "2:00 PM",
      type: "review",
      priority: "high",
      attendees: ["All Team Members", "Stakeholders"],
      location: "Main Conference Room"
    },
    {
      id: 3,
      title: "User Testing Session",
      description: "User interviews for new feature feedback",
      date: "2025-10-20",
      time: "11:00 AM",
      type: "research",
      attendees: ["Sarah", "Alex"],
      location: "User Testing Lab"
    },
    {
      id: 4,
      title: "Sprint Planning",
      description: "Next sprint planning and task assignment",
      date: "2025-10-25",
      time: "9:00 AM",
      type: "planning",
      attendees: ["All Team Members"],
      location: "Main Conference Room"
    }
  ];

  const getDefaultStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const defaultTasks = getDefaultTasks();
    const todaysTasks = defaultTasks.filter(task => 
      task.dueDate && new Date(task.dueDate).toISOString().split('T')[0] === today
    );
    const completedToday = todaysTasks.filter(task => task.status === 'done').length;
    
    return {
      completedTasks: 28,
      pendingTasks: 12,
      overdueTasks: 3,
      productivityScore: 8.2,
      avgCompletionTime: 2.4,
      focusSessions: 67,
      completedToday,
      todaysTotalTasks: todaysTasks.length,
      lastUpdated: new Date().toISOString()
    };
  };

  const value = {
    tasks,
    events,
    userStats,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    addEvent,
    updateEvent,
    deleteEvent,
    updateStats,
    getTasksForDate
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}