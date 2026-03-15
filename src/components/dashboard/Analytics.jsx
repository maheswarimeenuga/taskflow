// src/components/dashboard/Analytics.jsx - UPDATED VERSION
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './Layout';
import '../styles/dashboard.css';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState('tasks');
  
  // Real data state
  const [tasks, setTasks] = useState([]);
  const [userStats, setUserStats] = useState({
    completionRate: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    productivityScore: 8.2,
    avgCompletionTime: 2.4,
    focusSessions: 67
  });

  // Load real user data
  useEffect(() => {
    const loadUserData = () => {
      try {
        // Load tasks from localStorage (real user data)
        const savedTasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
        const savedStats = JSON.parse(localStorage.getItem('taskflow_stats')) || {};
        
        setTasks(savedTasks);
        
        // Calculate real statistics
        const completedTasks = savedTasks.filter(task => task.status === 'done').length;
        const pendingTasks = savedTasks.filter(task => task.status === 'pending').length;
        const inProgressTasks = savedTasks.filter(task => task.status === 'in-progress').length;
        const completionRate = savedTasks.length > 0 
          ? Math.round((completedTasks / savedTasks.length) * 100) 
          : 0;
        
        setUserStats({
          completionRate,
          completedTasks,
          pendingTasks,
          inProgressTasks,
          ...savedStats
        });
        
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  // Generate monthly chart data based on real tasks
  const generateChartData = useMemo(() => {
    const data = [];
    const daysInMonth = 30; // Using 30 days for monthly view
    
    for (let i = 0; i < daysInMonth; i++) {
      const today = new Date();
      today.setDate(today.getDate() - (daysInMonth - 1 - i));
      const dateStr = today.toISOString().split('T')[0];
      
      const completedToday = tasks.filter(t => {
        if (!t.updatedAt) return false;
        const taskDate = new Date(t.updatedAt).toISOString().split('T')[0];
        return taskDate === dateStr && t.status === 'done';
      }).length;
      
      data.push(completedToday);
    }
    
    return data;
  }, [tasks]);

  // Chart labels for monthly view (4 weeks)
  const chartLabels = useMemo(() => {
    return ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  }, []);

  // Group weekly data for the chart
  const weeklyChartData = useMemo(() => {
    if (generateChartData.length === 0) return [0, 0, 0, 0];
    
    const weeklyData = [];
    const daysPerWeek = 7;
    
    for (let week = 0; week < 4; week++) {
      const weekStart = week * daysPerWeek;
      const weekEnd = Math.min((week + 1) * daysPerWeek, generateChartData.length);
      const weekTasks = generateChartData.slice(weekStart, weekEnd).reduce((sum, val) => sum + val, 0);
      weeklyData.push(weekTasks);
    }
    
    return weeklyData;
  }, [generateChartData]);

  // Improved insights based on real data with better calculations
  const insights = useMemo(() => {
    const insightsList = [];
    
    // Calculate actual peak productivity time based on task completion times
    if (tasks.length > 0) {
      // Extract hour from task completion times
      const hourCounts = Array(24).fill(0);
      tasks.forEach(task => {
        if (task.status === 'done' && task.updatedAt) {
          const hour = new Date(task.updatedAt).getHours();
          hourCounts[hour]++;
        }
      });
      
      // Find peak hour
      const maxCount = Math.max(...hourCounts);
      const peakHourIndex = hourCounts.indexOf(maxCount);
      const peakHour = peakHourIndex > -1 ? 
        `${peakHourIndex % 12 === 0 ? 12 : peakHourIndex % 12} ${peakHourIndex < 12 ? 'AM' : 'PM'}` : 
        '10:00 AM';
      
      insightsList.push({
        title: 'Peak Productivity',
        value: `${peakHour} - ${(peakHourIndex + 2) % 12 === 0 ? 12 : (peakHourIndex + 2) % 12} ${peakHourIndex + 2 < 12 ? 'AM' : 'PM'}`,
        description: maxCount > 0 ? `Most tasks completed at this time (${maxCount} tasks)` : 'Based on general patterns',
        icon: '⏰',
        color: '#4f46e5'
      });
    } else {
      insightsList.push({
        title: 'Peak Productivity',
        value: '10:00 AM - 12:00 PM',
        description: 'Based on general productivity patterns',
        icon: '⏰',
        color: '#4f46e5'
      });
    }
    
    // Calculate best day based on actual data
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayCounts = Array(7).fill(0);
    
    tasks.forEach(task => {
      if (task.status === 'done' && task.updatedAt) {
        const day = new Date(task.updatedAt).getDay();
        dayCounts[day]++;
      }
    });
    
    const bestDayIndex = dayCounts.indexOf(Math.max(...dayCounts));
    const bestDay = bestDayIndex > -1 ? days[bestDayIndex] : 'Wednesday';
    const dailyAverage = tasks.length > 0 ? (userStats.completedTasks / 30).toFixed(1) : '0';
    
    insightsList.push({
      title: 'Most Productive Day',
      value: bestDay,
      description: `Average ${dailyAverage} tasks completed daily`,
      icon: '📅',
      color: '#3b82f6'
    });
    
    // Calculate actual completion streak
    const today = new Date();
    const last30Days = Array(30).fill(0).map((_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    });
    
    let streak = 0;
    for (const date of last30Days) {
      const hasCompletedTask = tasks.some(task => {
        if (task.status === 'done' && task.updatedAt) {
          const taskDate = new Date(task.updatedAt).toISOString().split('T')[0];
          return taskDate === date;
        }
        return false;
      });
      
      if (hasCompletedTask) {
        streak++;
      } else {
        break;
      }
    }
    
    insightsList.push({
      title: 'Completion Streak',
      value: `${streak} ${streak === 1 ? 'day' : 'days'}`,
      description: streak > 7 ? '🔥 Excellent consistency!' : streak > 3 ? 'Keep going!' : 'Start a streak!',
      icon: '🔥',
      color: '#f59e0b'
    });
    
    // Calculate focus efficiency based on completion rate
    const efficiency = Math.min(95, Math.max(60, userStats.completionRate + (userStats.inProgressTasks * 5)));
    insightsList.push({
      title: 'Focus Efficiency',
      value: `${efficiency}%`,
      description: efficiency > 80 ? 'Excellent focus!' : efficiency > 60 ? 'Good focus' : 'Room for improvement',
      icon: '⚡',
      color: '#10b981'
    });
    
    return insightsList;
  }, [tasks, userStats]);

  if (loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </Layout>
    );
  }

  const chartData = weeklyChartData;
  const maxValue = Math.max(...chartData, 1);

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">Analytics Dashboard</h1>
        <p className="page-subtitle">Real-time insights from your task data</p>
        <div className="backend-status connected">
          ✓ Using Real User Data
        </div>
      </div>

      {/* Stats Cards with Real Data */}
      <div className="stats-container">
        <div className="stat-card">
          <h3>Completion Rate</h3>
          <div className="stat-value">{userStats.completionRate}%</div>
          <div className={`stat-change ${userStats.completionRate > 50 ? 'positive' : 'negative'}`}>
            {userStats.completionRate > 50 ? '+On track' : 'Needs improvement'}
          </div>
        </div>
        
        <div className="stat-card">
          <h3>Tasks Completed</h3>
          <div className="stat-value">{userStats.completedTasks}</div>
          <div className="stat-change positive">
            {userStats.completedTasks > 0 ? `+${Math.round(userStats.completedTasks / 30)}/day avg` : 'Start completing tasks'}
          </div>
        </div>
        
        <div className="stat-card">
          <h3>In Progress</h3>
          <div className="stat-value">{userStats.inProgressTasks}</div>
          <div className="stat-change neutral">
            {userStats.inProgressTasks > 0 ? 'Active work' : 'No active tasks'}
          </div>
        </div>
        
        <div className="stat-card">
          <h3>Pending</h3>
          <div className="stat-value">{userStats.pendingTasks}</div>
          <div className="stat-change negative">
            {userStats.pendingTasks > 0 ? `${userStats.pendingTasks} waiting` : 'All clear!'}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column - Charts */}
        <div>
          {/* Monthly Task Completion Chart */}
          <div className="task-list">
            <div className="chart-controls">
              <h3>Monthly Task Completion</h3>
              <div className="control-group">
                <div className="metric-buttons">
                  <button
                    className="control-btn active"
                  >
                    Tasks Completed
                  </button>
                </div>
              </div>
            </div>

            {/* Chart Visualization */}
            <div className="chart-wrapper">
              <div className="chart-container" style={{ height: '250px' }}>
                {chartData.map((value, index) => {
                  const height = (value / maxValue) * 100;
                  const color = '#8b5cf6'; // Purple color for tasks chart
                  
                  return (
                    <div 
                      key={index}
                      className="chart-bar"
                      style={{ 
                        height: `${height}%`,
                        width: `${85 / chartData.length}%`,
                        background: `linear-gradient(to top, ${color}, ${color}dd)`
                      }}
                    >
                      <div className="chart-value">
                        {value} task{value !== 1 ? 's' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="chart-labels">
                {chartLabels.map((label, index) => (
                  <span key={index} style={{ width: `${100 / chartLabels.length}%` }}>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Task Distribution Chart */}
          <div className="task-list" style={{ marginTop: '30px' }}>
            <h3>Task Distribution</h3>
            <div className="distribution-chart">
              {[
                { label: 'Completed', value: userStats.completedTasks, color: '#10b981' },
                { label: 'In Progress', value: userStats.inProgressTasks, color: '#3b82f6' },
                { label: 'Pending', value: userStats.pendingTasks, color: '#f59e0b' },
              ].map((item, index) => {
                const total = userStats.completedTasks + userStats.inProgressTasks + userStats.pendingTasks;
                const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
                
                return (
                  <div key={index} className="distribution-item">
                    <div className="distribution-label">
                      <span className="distribution-dot" style={{ backgroundColor: item.color }}></span>
                      {item.label}
                    </div>
                    <div className="distribution-bar">
                      <div 
                        className="distribution-fill"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: item.color
                        }}
                      ></div>
                    </div>
                    <div className="distribution-value">
                      {item.value} ({percentage}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column - Insights & Recommendations */}
        <div>
          {/* Performance Insights */}
          <div className="task-list">
            <h3>Performance Insights</h3>
            <div className="insights-grid">
              {insights.map((insight, index) => (
                <div 
                  key={index}
                  className="insight-card"
                  style={{ borderLeft: `4px solid ${insight.color}` }}
                >
                  <div className="insight-header">
                    <div className="insight-icon" style={{ color: insight.color }}>
                      {insight.icon}
                    </div>
                    <div className="insight-title">{insight.title}</div>
                  </div>
                  <div className="insight-value" style={{ color: insight.color }}>
                    {insight.value}
                  </div>
                  <div className="insight-description">
                    {insight.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Improved Recommendations Section */}
          <div className="task-list" style={{ marginTop: '30px' }}>
            <h3>Smart Recommendations</h3>
            <div className="recommendations-grid">
              {[
                {
                  icon: '🎯',
                  title: 'Focus on Priority Tasks',
                  desc: `Complete ${Math.max(1, Math.floor(userStats.pendingTasks / 3))} high-priority tasks today to maintain momentum`,
                  color: '#ef4444',
                  bgColor: '#fee2e2'
                },
                {
                  icon: '⏰',
                  title: 'Schedule Deep Work',
                  desc: 'Block 2 hours during your peak productivity time for focused work sessions',
                  color: '#3b82f6',
                  bgColor: '#dbeafe'
                },
                {
                  icon: '📊',
                  title: 'Review Weekly Progress',
                  desc: 'Spend 15 minutes every Friday reviewing accomplishments and planning next week',
                  color: '#10b981',
                  bgColor: '#d1fae5'
                },
                {
                  icon: '🔄',
                  title: 'Break Down Tasks',
                  desc: userStats.pendingTasks > 0 
                    ? `Divide 1 large task into 3 smaller ones for better focus and progress tracking`
                    : 'Review completed tasks for patterns to optimize future work',
                  color: '#8b5cf6',
                  bgColor: '#ede9fe'
                }
              ].map((rec, index) => (
                <div 
                  key={index}
                  className="recommendation-card"
                  style={{ 
                    border: `1px solid ${rec.color}40`,
                    backgroundColor: rec.bgColor
                  }}
                >
                  <div className="recommendation-header">
                    <div 
                      className="recommendation-icon"
                      style={{ 
                        backgroundColor: `${rec.color}20`,
                        color: rec.color,
                        fontSize: '20px'
                      }}
                    >
                      {rec.icon}
                    </div>
                    <div className="recommendation-title" style={{ color: rec.color }}>
                      {rec.title}
                    </div>
                  </div>
                  <div className="recommendation-content">
                    <p className="recommendation-desc">{rec.desc}</p>
                    <div className="recommendation-action">
                      <span style={{ color: rec.color, fontWeight: '500' }}>→</span>
                      <span> Implement this week</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS for new elements */}
      <style jsx>{`
        .distribution-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 8px;
        }
        
        .stat-change.neutral {
          color: #64748b;
        }
        
        .stat-change.neutral::before {
          content: '↔ ';
        }
        
        .recommendations-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          margin-top: 15px;
        }
        
        .recommendation-card {
          border-radius: 12px;
          padding: 18px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        
        .recommendation-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .recommendation-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        
        .recommendation-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }
        
        .recommendation-title {
          font-size: 16px;
          font-weight: 600;
          flex: 1;
        }
        
        .recommendation-content {
          margin-left: 52px; /* Align with icon */
        }
        
        .recommendation-desc {
          color: #4b5563;
          font-size: 14px;
          line-height: 1.5;
          margin-bottom: 8px;
        }
        
        .recommendation-action {
          font-size: 13px;
          color: #6b7280;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .insights-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-top: 15px;
        }
        
        .insight-card {
          background: white;
          border-radius: 10px;
          padding: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .insight-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }
        
        .insight-icon {
          font-size: 20px;
        }
        
        .insight-title {
          font-size: 14px;
          color: #6b7280;
        }
        
        .insight-value {
          font-size: 20px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        
        .insight-description {
          font-size: 12px;
          color: #9ca3af;
        }
        
        @media (max-width: 768px) {
          .insights-grid {
            grid-template-columns: 1fr;
          }
          
          .dashboard-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }
      `}</style>
    </Layout>
  );
};

export default Analytics;