// src/components/dashboard/WeeklyProductivity.jsx
import React, { useMemo } from 'react';
import Layout from './Layout';
import { useHybridData } from '../../context/HybridDataContext';
import '../styles/dashboard.css';

const WeeklyProductivity = () => {
  const { tasks } = useHybridData();

  // Calculate real weekly data from user tasks
  const weekData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const result = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      const dayName = days[date.getDay()];
      
      // Count tasks for this day
      const tasksCount = tasks.filter(task => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
        return taskDate === dateStr;
      }).length;
      
      result.push({
        day: dayName,
        tasks: tasksCount,
        active: i === 6 // Today is active
      });
    }
    
    return result;
  }, [tasks]);

  // Calculate real statistics
  const completedThisWeek = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    return tasks.filter(task => {
      if (task.status !== 'done' || !task.updatedAt) return false;
      const completedDate = new Date(task.updatedAt);
      return completedDate >= weekAgo;
    }).length;
  }, [tasks]);

  const productivityScore = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.status === 'done').length;
    return Math.round((completedTasks / tasks.length) * 100) / 10; // Convert to 0-10 scale
  }, [tasks]);

  // Calculate real productivity trends
  const productivityTrends = useMemo(() => {
    const trends = [];
    const weeks = 7;
    
    for (let i = 0; i < weeks; i++) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - ((weeks - i) * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      const weekTasks = tasks.filter(task => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate);
        return taskDate >= weekStart && taskDate <= weekEnd;
      });
      
      const completedWeekTasks = weekTasks.filter(task => task.status === 'done').length;
      const productivity = weekTasks.length > 0 
        ? Math.round((completedWeekTasks / weekTasks.length) * 100)
        : 50;
      
      trends.push(productivity);
    }
    
    return trends;
  }, [tasks]);

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">{productivityScore.toFixed(1)}</h1>
        <p className="page-subtitle">Your productivity score this week</p>
      </div>
      
      <div className="stats-container">
        <div className="stat-card">
          <h3>Tasks Completed</h3>
          <div className="stat-value">{completedThisWeek}</div>
          <div className="stat-change positive">
            Daily avg: {Math.round(completedThisWeek / 7)}
          </div>
        </div>
        
        <div className="stat-card">
          <h3>Productivity Score</h3>
          <div className="stat-value">{productivityScore.toFixed(1)}/10</div>
          <div className="stat-change positive">Based on {tasks.length} total tasks</div>
        </div>
        
        <div className="stat-card">
          <h3>Active Tasks</h3>
          <div className="stat-value">
            {tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length}
          </div>
          <div className="stat-change negative">
            {weekData[6].tasks} due today
          </div>
        </div>
      </div>
      
      <div className="dashboard-grid">
        <div>
          <div className="task-list">
            <h3>Weekly Overview</h3>
            <div className="week-days" style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              {weekData.map((day, index) => (
                <div 
                  key={index} 
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '20px 10px',
                    background: day.active 
                      ? 'linear-gradient(135deg, #4f46e5, #3b82f6)' 
                      : 'white',
                    color: day.active ? 'white' : '#64748b',
                    borderRadius: '15px',
                    boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '5px' }}>
                    {day.day}
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '700' }}>
                    {day.tasks}
                  </div>
                  <div style={{ fontSize: '12px', opacity: '0.8' }}>
                    tasks
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="task-list">
            <h3>Productivity Trends</h3>
            <div className="chart-wrapper">
              <div className="chart-container" style={{ height: '200px' }}>
                {productivityTrends.map((value, index) => (
                  <div 
                    key={index}
                    className="chart-bar"
                    style={{ 
                      height: `${value}%`,
                      background: value >= 80 
                        ? 'linear-gradient(180deg, #4f46e5, #3b82f6)' 
                        : value >= 60
                        ? 'linear-gradient(180deg, #3b82f6, #60a5fa)'
                        : 'linear-gradient(180deg, #94a3b8, #64748b)'
                    }}
                    title={`${value}% productivity`}
                  />
                ))}
              </div>
              <div className="chart-labels">
                {['6w ago', '5w ago', '4w ago', '3w ago', '2w ago', '1w ago', 'This Week'].map((label, idx) => (
                  <span key={idx}>{label}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        <div>
          <div className="task-list">
            <h3>Recent Activity</h3>
            {tasks.slice(0, 5).map((task, index) => (
              <div key={index} className="task-item" style={{ borderBottom: 'none', padding: '15px 0' }}>
                <input 
                  type="checkbox" 
                  className="task-checkbox" 
                  checked={task.status === 'done'}
                  readOnly
                  style={{ width: '18px', height: '18px' }}
                />
                <div className="task-content">
                  <div 
                    className="task-title" 
                    style={{ 
                      fontSize: '15px',
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                      opacity: task.status === 'done' ? '0.6' : '1'
                    }}
                  >
                    {task.title}
                  </div>
                  <div className="task-meta" style={{ fontSize: '12px' }}>
                    {task.dueDate && (
                      <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default WeeklyProductivity;