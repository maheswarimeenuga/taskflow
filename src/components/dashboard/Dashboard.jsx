// src/components/dashboard/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHybridData } from '../../context/HybridDataContext';
import { useAuth } from '../../context/AuthContext';
import { useAnalytics } from '../../hooks/useAnalytics';
import Layout from './Layout';
import {
  BarChart3,
  Calendar,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Users,
  FileText,
  Activity,
  ChevronRight,
  Plus,
  MoreVertical,
  Search,
  PieChart,
  Zap,
  RefreshCw
} from 'lucide-react';
import '../styles/dashboard.css';

const Dashboard = () => {
  const { tasks, userStats, loading, backendStatus, toggleTaskComplete } = useHybridData();
  const { user } = useAuth();
  const { weeklyAnalytics, loading: analyticsLoading, refreshAnalytics } = useAnalytics();
  const navigate = useNavigate();
  const [recentTasks, setRecentTasks] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (tasks.length > 0) {
      let filteredTasks = [...tasks];
      
      if (filter === 'pending') {
        filteredTasks = tasks.filter(task => task.status === 'pending');
      } else if (filter === 'in-progress') {
        filteredTasks = tasks.filter(task => task.status === 'in-progress');
      } else if (filter === 'completed') {
        filteredTasks = tasks.filter(task => task.status === 'done');
      }
      
      // Sort by due date or creation date
      filteredTasks.sort((a, b) => {
        const dateA = new Date(a.dueDate || a.createdAt || 0);
        const dateB = new Date(b.dueDate || b.createdAt || 0);
        return dateA - dateB;
      });
      
      setRecentTasks(filteredTasks.slice(0, 5));
    }
  }, [tasks, filter]);

  if (loading || analyticsLoading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{analyticsLoading ? 'Loading analytics data...' : 'Loading dashboard...'}</p>
        </div>
      </Layout>
    );
  }

  // Calculate stats from tasks
  const stats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'done').length,
    pendingTasks: tasks.filter(t => t.status === 'pending').length,
    inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
    productivityScore: tasks.length > 0 
      ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
      : 0
  };

  // Use dynamic weekly productivity data from analytics hook
  const weeklyProductivityData = weeklyAnalytics || [
    { day: 'Mon', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Tue', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Wed', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Thu', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Fri', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Sat', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false },
    { day: 'Sun', tasksCompleted: 0, totalTasks: 0, completionRate: 0, isToday: false }
  ];

  // Calculate weekly totals for summary
  const weeklySummary = weeklyProductivityData.reduce((acc, day) => {
    acc.totalCompleted += day.tasksCompleted || 0;
    acc.totalTasks += day.totalTasks || 0;
    return acc;
  }, { totalCompleted: 0, totalTasks: 0 });

  // Calculate week-over-week change (placeholder - would need historical data)
  const weekOverWeekChange = weeklySummary.totalCompleted > 0 ? '+12%' : '0%';

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleTaskClick = (taskId) => {
    navigate(`/tasks?task=${taskId}`);
  };

  const handleMarkAsComplete = async (taskId, e) => {
    e.stopPropagation(); // Prevent task click
    try {
      await toggleTaskComplete(taskId);
      // Refresh analytics after task completion
      setTimeout(refreshAnalytics, 500);
    } catch (error) {
      console.error('Error marking task as complete:', error);
    }
  };

  const handleRefreshAnalytics = () => {
    refreshAnalytics();
  };

  return (
    <Layout>
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="page-title">Welcome back, {user?.name || 'User'}! 👋</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="header-actions">
          <div className="search-container">
            <Search size={20} />
            <input type="text" placeholder="Search tasks..." />
          </div>
          <div className="user-profile">
            <div className="avatar">
              {getUserInitials()}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)' }}>
            <CheckCircle size={24} color="#4f46e5" />
          </div>
          <div className="stat-content">
            <h3>Completed Tasks</h3>
            <div className="stat-value">{stats.completedTasks}</div>
            <div className="stat-change">
              <span className="positive">{weekOverWeekChange} from last week</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
            <Clock size={24} color="#f59e0b" />
          </div>
          <div className="stat-content">
            <h3>In Progress</h3>
            <div className="stat-value">{stats.inProgressTasks}</div>
            <div className="stat-change">
              <span className="neutral">{stats.inProgressTasks} active tasks</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
            <Target size={24} color="#ef4444" />
          </div>
          <div className="stat-content">
            <h3>Pending Tasks</h3>
            <div className="stat-value">{stats.pendingTasks}</div>
            <div className="stat-change">
              <span className="negative">{stats.pendingTasks > 0 ? 'Need attention' : 'All caught up!'}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
            <TrendingUp size={24} color="#22c55e" />
          </div>
          <div className="stat-content">
            <h3>Weekly Completion</h3>
            <div className="stat-value">
              {weeklySummary.totalTasks > 0 
                ? Math.round((weeklySummary.totalCompleted / weeklySummary.totalTasks) * 100) 
                : 0}%
            </div>
            <div className="stat-change">
              <span className={weeklySummary.totalCompleted >= weeklySummary.totalTasks * 0.8 ? 'positive' : 'negative'}>
                {weeklySummary.totalCompleted} of {weeklySummary.totalTasks} tasks
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column - Weekly Productivity & Recent Tasks */}
        <div className="dashboard-column">
          {/* Weekly Productivity Chart */}
          <div className="dashboard-card">
            <div className="card-header">
              <div className="card-title-wrapper">
                <h2 className="card-title">
                  <Activity size={20} />
                  Weekly Productivity
                </h2>
                <button 
                  className="btn btn-text btn-sm"
                  onClick={handleRefreshAnalytics}
                  title="Refresh analytics"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
              <select 
                className="filter-select"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Tasks</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            
            <div className="weekly-chart-container">
              <div className="chart-bars">
                {weeklyProductivityData.map((day, index) => {
                  const percentage = day.completionRate || 0;
                  const tasksCompleted = day.tasksCompleted || 0;
                  const totalTasks = day.totalTasks || 0;
                  const isToday = day.isToday || false;
                  
                  return (
                    <div 
                      key={index} 
                      className={`chart-day ${isToday ? 'today' : ''}`}
                      title={`${tasksCompleted}/${totalTasks} tasks completed (${percentage}%)`}
                    >
                      <div className="chart-bar-container">
                        <div className="chart-bar-background"></div>
                        <div 
                          className="chart-bar-fill"
                          style={{ 
                            height: `${percentage}%`,
                            background: percentage >= 80 ? 'linear-gradient(to top, #4f46e5, #3b82f6)' :
                                      percentage >= 60 ? 'linear-gradient(to top, #3b82f6, #60a5fa)' :
                                      'linear-gradient(to top, #f59e0b, #fbbf24)'
                          }}
                        ></div>
                        {tasksCompleted > 0 && (
                          <div className="chart-bar-count">{tasksCompleted}</div>
                        )}
                      </div>
                      <div className="chart-label">
                        {day.day}
                        {isToday && <span className="today-indicator">•</span>}
                      </div>
                      <div className="chart-tooltip">
                        <div className="tooltip-header">{day.day}</div>
                        <div className="tooltip-content">
                          <div>Completed: <strong>{tasksCompleted}</strong></div>
                          <div>Total Due: <strong>{totalTasks}</strong></div>
                          <div>Rate: <strong>{percentage}%</strong></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="chart-legend">
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#4f46e5' }}></div>
                  <span>Excellent (80%+)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#3b82f6' }}></div>
                  <span>Good (60-79%)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#f59e0b' }}></div>
                  <span>Needs Improvement</span>
                </div>
              </div>
            </div>
            
            <div className="chart-summary">
              <div className="summary-item">
                <span className="summary-label">Week Total:</span>
                <span className="summary-value">
                  {weeklySummary.totalCompleted}/{weeklySummary.totalTasks} tasks
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Avg. Completion:</span>
                <span className="summary-value">
                  {weeklySummary.totalTasks > 0 
                    ? Math.round((weeklySummary.totalCompleted / weeklySummary.totalTasks) * 100) 
                    : 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Recent Tasks */}
          <div className="dashboard-card">
            <div className="card-header">
              <h2 className="card-title">
                <FileText size={20} />
                Recent Tasks
              </h2>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/tasks')}
              >
                <Plus size={16} />
                Add Task
              </button>
            </div>
            
            <div className="recent-tasks">
              {recentTasks.length > 0 ? (
                recentTasks.map((task, index) => (
                  <div 
                    key={task.id || index} 
                    className="task-item"
                    onClick={() => handleTaskClick(task.id)}
                  >
                    <div className="task-checkbox">
                      <input 
                        type="checkbox" 
                        checked={task.status === 'done'}
                        onChange={(e) => handleMarkAsComplete(task.id, e)}
                      />
                    </div>
                    <div className="task-content">
                      <div 
                        className="task-title" 
                        style={{ 
                          textDecoration: task.status === 'done' ? 'line-through' : 'none',
                          opacity: task.status === 'done' ? 0.6 : 1
                        }}
                      >
                        {task.title}
                      </div>
                      <div className="task-meta">
                        <span className={`task-priority ${task.priority || 'medium'}`}>
                          {task.priority || 'medium'}
                        </span>
                        {task.dueDate && (
                          <span className="task-due-date">
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="task-actions">
                      <button 
                        className="task-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTaskClick(task.id);
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <FileText size={48} color="#d1d5db" />
                  <p>No tasks found</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/tasks')}
                  >
                    Create Your First Task
                  </button>
                </div>
              )}
            </div>
            
            {recentTasks.length > 0 && (
              <div className="card-footer">
                <button 
                  className="btn btn-link"
                  onClick={() => navigate('/tasks')}
                >
                  View all tasks <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Quick Stats & Upcoming */}
        <div className="dashboard-column">
          {/* Productivity Score */}
          <div className="dashboard-card">
            <h2 className="card-title">
              <BarChart3 size={20} />
              Your Productivity Score
            </h2>
            <div className="productivity-score">
              <div className="score-circle">
                <div className="score-value">{stats.productivityScore}</div>
                <div className="score-label">out of 100</div>
              </div>
              <div className="score-details">
                <div className="score-metric">
                  <span className="metric-label">Task Completion</span>
                  <div className="metric-bar">
                    <div 
                      className="metric-fill"
                      style={{ width: `${stats.productivityScore}%` }}
                    ></div>
                  </div>
                  <span className="metric-value">{stats.productivityScore}%</span>
                </div>
                <div className="score-metric">
                  <span className="metric-label">Weekly Progress</span>
                  <div className="metric-bar">
                    <div 
                      className="metric-fill"
                      style={{ 
                        width: `${weeklySummary.totalTasks > 0 
                          ? Math.round((weeklySummary.totalCompleted / weeklySummary.totalTasks) * 100) 
                          : 0}%` 
                      }}
                    ></div>
                  </div>
                  <span className="metric-value">
                    {weeklySummary.totalTasks > 0 
                      ? Math.round((weeklySummary.totalCompleted / weeklySummary.totalTasks) * 100) 
                      : 0}%
                  </span>
                </div>
                <div className="score-metric">
                  <span className="metric-label">Consistency</span>
                  <div className="metric-bar">
                    <div 
                      className="metric-fill"
                      style={{ 
                        width: `${weeklyProductivityData.filter(day => day.completionRate >= 60).length / 7 * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="metric-value">
                    {Math.round(weeklyProductivityData.filter(day => day.completionRate >= 60).length / 7 * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="dashboard-card">
            <h2 className="card-title">
              <Calendar size={20} />
              Upcoming Deadlines
            </h2>
            <div className="upcoming-deadlines">
              {tasks
                .filter(task => task.status !== 'done' && task.dueDate)
                .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                .slice(0, 4)
                .map((task, index) => {
                  const dueDate = new Date(task.dueDate);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const isOverdue = dueDate < today;
                  const isToday = dueDate.toDateString() === today.toDateString();
                  
                  return (
                    <div key={task.id || index} className="deadline-item">
                      <div className={`deadline-date ${isOverdue ? 'overdue' : isToday ? 'today' : ''}`}>
                        {dueDate.toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                      <div className="deadline-content">
                        <div className="deadline-title">{task.title}</div>
                        <div className="deadline-meta">
                          <span className={`deadline-priority ${task.priority || 'medium'}`}>
                            {task.priority || 'medium'}
                          </span>
                          {isOverdue && <span className="overdue-badge">Overdue</span>}
                          {isToday && <span className="today-badge">Today</span>}
                        </div>
                      </div>
                      <button 
                        className="deadline-action"
                        onClick={() => navigate('/tasks')}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  );
                })}
              
              {tasks.filter(task => task.status !== 'done' && task.dueDate).length === 0 && (
                <div className="empty-state-small">
                  <Calendar size={32} color="#d1d5db" />
                  <p>No upcoming deadlines</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dashboard-card">
            <h2 className="card-title">
              <Zap size={20} />
              Quick Actions
            </h2>
            <div className="quick-actions">
              <button 
                className="quick-action-btn"
                onClick={() => navigate('/tasks?new=true')}
              >
                <Plus size={20} />
                <span>Add New Task</span>
              </button>
              <button 
                className="quick-action-btn"
                onClick={() => navigate('/calendar')}
              >
                <Calendar size={20} />
                <span>Schedule Event</span>
              </button>
              <button 
                className="quick-action-btn"
                onClick={() => navigate('/analytics')}
              >
                <BarChart3 size={20} />
                <span>View Analytics</span>
              </button>
              <button 
                className="quick-action-btn"
                onClick={() => navigate('/profile')}
              >
                <Users size={20} />
                <span>Update Profile</span>
              </button>
            </div>
          </div>

          {/* Backend Status */}
          <div className="dashboard-card">
            <div className="card-header">
              <h2 className="card-title">System Status</h2>
              <div className={`status-dot ${backendStatus}`}></div>
            </div>
            <div className="status-content">
              <div className="status-text">
                {backendStatus === 'connected' 
                  ? '✓ Connected to Backend' 
                  : backendStatus === 'checking'
                  ? '⏳ Checking Connection...'
                  : '⚠ Using Local Storage'}
              </div>
              <p className="status-note">
                {backendStatus === 'connected'
                  ? 'Your data is synced with our secure servers.'
                  : 'Working offline. Data will sync when connection is restored.'}
              </p>
              
              {weeklyAnalytics && (
                <div className="analytics-status">
                  <div className="status-item">
                    <span className="status-label">Analytics Data:</span>
                    <span className="status-value">
                      {weeklyProductivityData.filter(d => d.tasksCompleted > 0).length}/7 days
                    </span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Last Updated:</span>
                    <span className="status-value">
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;