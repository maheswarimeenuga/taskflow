// src/components/dashboard/Calendar.jsx - FIXED VERSION
import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { useData } from '../../context/DataContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle,
  Target,
  Star,
  Bell,
  Zap,
  Flag
} from 'lucide-react';
import '../styles/dashboard.css';

const Calendar = () => {
  const { tasks, toggleTaskComplete } = useData();

  // Normalize date to YYYY-MM-DD format - DEFINE THIS FIRST
  const normalizeDate = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().split('T')[0];
  };

  // Get today's date once when component loads
  const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return {
      date: new Date(today),
      normalized: normalizeDate(today)
    };
  };
  
  const today = getToday();
  const [currentDate, setCurrentDate] = useState(today.date);
  const [selectedDate, setSelectedDate] = useState(today.normalized);
  const [filterPriority, setFilterPriority] = useState('all');

  // Navigation
  const prevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    const today = getToday();
    setCurrentDate(today.date);
    setSelectedDate(today.normalized);
    console.log('Today button clicked - navigating to:', today.normalized);
  };

  // Generate calendar grid
  const generateCalendarGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const todayNormalized = today.normalized;
    
    const weeks = [];
    let week = [];
    
    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      const dateNormalized = normalizeDate(date);
      week.push({
        date,
        dateNormalized,
        isCurrentMonth: false,
        isToday: dateNormalized === todayNormalized,
        isSelected: dateNormalized === selectedDate
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateNormalized = normalizeDate(date);
      
      week.push({
        date,
        dateNormalized,
        isCurrentMonth: true,
        isToday: dateNormalized === todayNormalized,
        isSelected: dateNormalized === selectedDate
      });
      
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    
    // Next month days
    let nextMonthDay = 1;
    while (week.length < 7) {
      const date = new Date(year, month + 1, nextMonthDay);
      const dateNormalized = normalizeDate(date);
      week.push({
        date,
        dateNormalized,
        isCurrentMonth: false,
        isToday: dateNormalized === todayNormalized,
        isSelected: dateNormalized === selectedDate
      });
      nextMonthDay++;
    }
    
    if (week.length > 0) weeks.push(week);
    
    return weeks;
  };

  // Get tasks for a specific date
  const getTasksForDate = (dateNormalized) => {
    if (!dateNormalized) return [];
    
    return tasks.filter(task => {
      if (!task) return false;
      
      const taskDate = task.dueDate || task.date;
      if (!taskDate) return false;
      
      // Normalize task date
      const taskDateNormalized = normalizeDate(taskDate);
      
      // Compare normalized dates
      return taskDateNormalized === dateNormalized;
    });
  };

  // Get overdue tasks
  const getOverdueTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return tasks.filter(task => {
      if (task.status === 'done') return false;
      
      const taskDate = task.dueDate || task.date;
      if (!taskDate) return false;
      
      const dueDate = new Date(taskDate);
      dueDate.setHours(0, 0, 0, 0);
      
      return dueDate < today;
    });
  };

  // Get today's tasks
  const getTodayTasks = () => {
    return getTasksForDate(today.normalized);
  };

  // Priority color mapping
  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981'
    };
    return colors[priority] || colors.medium;
  };

  // Priority icon
  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return <AlertCircle size={12} />;
      case 'medium': return <Target size={12} />;
      case 'low': return <Star size={12} />;
      default: return null;
    }
  };

  const weeks = generateCalendarGrid();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const overdueTasks = getOverdueTasks();
  const todayTasks = getTodayTasks();
  const totalTasks = tasks.length;

  // Debug: Check if we're showing the right month
  useEffect(() => {
    console.log('Current calendar month:', currentDate.getMonth() + 1, currentDate.getFullYear());
    console.log('Today is:', today.normalized);
    console.log('Selected date:', selectedDate);
  }, [currentDate, selectedDate]);

  return (
    <Layout>
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="page-title">
            <CalendarIcon size={32} style={{ marginRight: '12px' }} />
            Task Calendar
          </h1>
          <p className="page-subtitle">All tasks shown directly in calendar dates</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={goToToday}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <CalendarIcon size={16} />
          Today
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-header">
          <div className="calendar-nav">
            <button className="nav-btn-icon" onClick={prevMonth}>
              <ChevronLeft size={24} />
            </button>
            <h2 className="current-month">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              {currentDate.getMonth() === today.date.getMonth() && 
               currentDate.getFullYear() === today.date.getFullYear() && 
               <span style={{ fontSize: '14px', color: '#3b82f6', marginLeft: '10px' }}>
                 (Current Month)
               </span>
              }
            </h2>
            <button className="nav-btn-icon" onClick={nextMonth}>
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="calendar-stats">
            <div className="stat-badge">
              <div className="stat-icon overdue">
                <Bell size={14} />
              </div>
              <span className="stat-label">Overdue</span>
              <span className="stat-value">{overdueTasks.length}</span>
            </div>
            <div className="stat-badge">
              <div className="stat-icon today">
                <Zap size={14} />
              </div>
              <span className="stat-label">Today</span>
              <span className="stat-value">{todayTasks.length}</span>
            </div>
            <div className="stat-badge">
              <div className="stat-icon total">
                <CalendarIcon size={14} />
              </div>
              <span className="stat-label">Total</span>
              <span className="stat-value">{totalTasks}</span>
            </div>
          </div>
        </div>

        <div className="calendar-filters">
          <div className="filter-group">
            <label>Filter by Priority:</label>
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filterPriority === 'all' ? 'active' : ''}`}
                onClick={() => setFilterPriority('all')}
              >
                All Tasks
              </button>
              <button 
                className={`filter-btn ${filterPriority === 'high' ? 'active' : ''}`}
                onClick={() => setFilterPriority('high')}
              >
                <AlertCircle size={12} /> High
              </button>
              <button 
                className={`filter-btn ${filterPriority === 'medium' ? 'active' : ''}`}
                onClick={() => setFilterPriority('medium')}
              >
                <Target size={12} /> Medium
              </button>
              <button 
                className={`filter-btn ${filterPriority === 'low' ? 'active' : ''}`}
                onClick={() => setFilterPriority('low')}
              >
                <Star size={12} /> Low
              </button>
            </div>
          </div>
        </div>

        <div className="calendar-view">
          <div className="calendar-weekdays">
            {dayNames.map(day => (
              <div key={day} className="weekday-header">
                {day}
              </div>
            ))}
          </div>
          
          <div className="calendar-days">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="calendar-week">
                {week.map((day, dayIndex) => {
                  const dayTasks = getTasksForDate(day.dateNormalized);
                  const filteredTasks = filterPriority === 'all' 
                    ? dayTasks 
                    : dayTasks.filter(task => task.priority === filterPriority);
                  
                  const hasTasks = filteredTasks.length > 0;
                  const hasHighPriority = filteredTasks.some(task => task.priority === 'high');
                  const completedTasks = filteredTasks.filter(task => task.status === 'done').length;
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`calendar-day ${day.isCurrentMonth ? 'current-month' : 'other-month'} ${day.isToday ? 'today' : ''} ${day.isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        if (day.isCurrentMonth) {
                          setSelectedDate(day.dateNormalized);
                        }
                      }}
                    >
                      <div className="day-header">
                        <span className="day-number">
                          {day.date.getDate()}
                          {day.isToday && (
                            <span className="today-star">⭐</span>
                          )}
                        </span>
                        {day.isToday && (
                          <div className="today-badge">
                            Today
                          </div>
                        )}
                      </div>
                      
                      {hasTasks && (
                        <div className="day-tasks-container">
                          <div className="task-count-indicator">
                            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
                            {completedTasks > 0 && (
                              <span className="completed-count">
                                ({completedTasks} ✓)
                              </span>
                            )}
                          </div>
                          
                          <div className="task-preview-list">
                            {filteredTasks.slice(0, 2).map((task, idx) => {
                              const isCompleted = task.status === 'done';
                              const priorityColor = getPriorityColor(task.priority);
                              
                              return (
                                <div 
                                  key={task.id || idx}
                                  className={`task-preview ${isCompleted ? 'completed' : ''}`}
                                  style={{
                                    background: isCompleted ? '#d1fae5' : priorityColor + '30',
                                    borderLeft: `3px solid ${isCompleted ? '#10b981' : priorityColor}`
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleTaskComplete(task.id);
                                  }}
                                >
                                  <div className="task-preview-content">
                                    <div className="task-preview-icon">
                                      {isCompleted ? (
                                        <CheckCircle size={12} color="#10b981" />
                                      ) : (
                                        getPriorityIcon(task.priority)
                                      )}
                                    </div>
                                    <div className="task-preview-title">
                                      {task.title}
                                    </div>
                                    {isCompleted && (
                                      <div className="task-completed-check">
                                        ✓
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                            
                            {filteredTasks.length > 2 && (
                              <div className="more-tasks-indicator">
                                +{filteredTasks.length - 2} more
                              </div>
                            )}
                          </div>
                          
                          {hasHighPriority && (
                            <div className="high-priority-alert">
                              <Flag size={10} color="#ef4444" />
                              <span>High Priority</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {!hasTasks && day.isToday && (
                        <div className="no-tasks-message">
                          No tasks for today
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="calendar-footer">
          <div className="legend">
            <div className="legend-item">
              <div className="legend-color high"></div>
              <span>High Priority</span>
            </div>
            <div className="legend-item">
              <div className="legend-color medium"></div>
              <span>Medium Priority</span>
            </div>
            <div className="legend-item">
              <div className="legend-color low"></div>
              <span>Low Priority</span>
            </div>
            <div className="legend-item">
              <div className="legend-color completed"></div>
              <span>Completed</span>
            </div>
          </div>
          
          <div className="debug-info" style={{ 
            fontSize: '12px', 
            color: '#9ca3af', 
            marginTop: '10px',
            textAlign: 'center'
          }}>
            Today: {today.normalized} | Showing: {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </div>
        </div>
      </div>

      <style jsx>{`
        .calendar-container {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        
        .calendar-header {
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }
        
        .calendar-nav {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        
        .nav-btn-icon {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .nav-btn-icon:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }
        
        .current-month {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
          min-width: 200px;
          text-align: center;
        }
        
        .calendar-stats {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        
        .stat-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 20px;
          font-size: 14px;
        }
        
        .stat-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-icon.overdue {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
        
        .stat-icon.today {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }
        
        .stat-icon.total {
          background: rgba(79, 70, 229, 0.1);
          color: #4f46e5;
        }
        
        .stat-label {
          color: #6b7280;
        }
        
        .stat-value {
          font-weight: 700;
          color: #1f2937;
        }
        
        .calendar-filters {
          padding: 16px 20px;
          border-bottom: 1px solid #e5e7eb;
          background: white;
        }
        
        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .filter-group label {
          font-size: 14px;
          font-weight: 600;
          color: #4b5563;
        }
        
        .filter-buttons {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        
        .filter-btn {
          padding: 8px 16px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          font-size: 14px;
          font-weight: 500;
          color: #6b7280;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        
        .filter-btn:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }
        
        .filter-btn.active {
          background: #4f46e5;
          color: white;
          border-color: #4f46e5;
        }
        
        .calendar-view {
          padding: 20px;
        }
        
        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          background: #f8fafc;
          border-radius: 8px;
          margin-bottom: 10px;
        }
        
        .weekday-header {
          padding: 12px;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .calendar-days {
          display: flex;
          flex-direction: column;
        }
        
        .calendar-week {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          border-bottom: 1px solid #f3f4f6;
        }
        
        .calendar-week:last-child {
          border-bottom: none;
        }
        
        .calendar-day {
          min-height: 160px;
          padding: 12px;
          border-right: 1px solid #f3f4f6;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          background: white;
        }
        
        .calendar-day:hover {
          background: #f9fafb;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          z-index: 1;
        }
        
        .calendar-day.selected {
          background: #eff6ff;
          border: 2px solid #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          z-index: 2;
        }
        
        .calendar-day.today {
          background: #fef3c7;
        }
        
        .calendar-day.today.selected {
          background: #fef3c7;
          border: 2px solid #f59e0b;
        }
        
        .calendar-day.other-month {
          background: #f9fafb;
          opacity: 0.5;
        }
        
        .calendar-day:last-child {
          border-right: none;
        }
        
        .day-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        
        .day-number {
          font-size: 16px;
          font-weight: 700;
          color: #374151;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .today-star {
          font-size: 12px;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .today-badge {
          font-size: 10px;
          font-weight: 700;
          color: #d97706;
          background: rgba(245, 158, 11, 0.1);
          padding: 2px 6px;
          border-radius: 10px;
          text-transform: uppercase;
        }
        
        .day-tasks-container {
          margin-top: 8px;
        }
        
        .task-count-indicator {
          font-size: 11px;
          font-weight: 600;
          color: #6b7280;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .completed-count {
          color: #10b981;
          font-weight: 700;
        }
        
        .task-preview-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .task-preview {
          padding: 6px 8px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .task-preview:hover {
          transform: translateX(4px);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }
        
        .task-preview.completed {
          opacity: 0.8;
        }
        
        .task-preview-content {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .task-preview-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .task-preview-title {
          font-size: 11px;
          font-weight: 600;
          color: #1f2937;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
        }
        
        .task-preview.completed .task-preview-title {
          text-decoration: line-through;
          color: #6b7280;
        }
        
        .task-completed-check {
          font-size: 12px;
          font-weight: bold;
          color: #10b981;
          flex-shrink: 0;
        }
        
        .more-tasks-indicator {
          font-size: 10px;
          color: #9ca3af;
          text-align: center;
          padding: 4px;
          background: #f3f4f6;
          border-radius: 4px;
          margin-top: 2px;
          font-weight: 600;
        }
        
        .high-priority-alert {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          color: #ef4444;
          font-weight: 700;
          margin-top: 6px;
          padding: 4px 6px;
          background: rgba(239, 68, 68, 0.1);
          border-radius: 4px;
        }
        
        .no-tasks-message {
          font-size: 11px;
          color: #9ca3af;
          text-align: center;
          padding: 8px;
          font-style: italic;
          margin-top: 8px;
        }
        
        .calendar-footer {
          padding: 20px;
          border-top: 1px solid #e5e7eb;
          background: #f8fafc;
        }
        
        .legend {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #6b7280;
        }
        
        .legend-color {
          width: 16px;
          height: 16px;
          border-radius: 4px;
        }
        
        .legend-color.high {
          background: #ef4444;
        }
        
        .legend-color.medium {
          background: #f59e0b;
        }
        
        .legend-color.low {
          background: #10b981;
        }
        
        .legend-color.completed {
          background: #d1fae5;
        }
        
        @media (max-width: 768px) {
          .calendar-day {
            min-height: 120px;
            padding: 8px;
          }
          
          .day-number {
            font-size: 14px;
          }
          
          .task-preview-title {
            font-size: 10px;
          }
          
          .calendar-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }
          
          .calendar-stats {
            width: 100%;
            justify-content: center;
          }
          
          .filter-group {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .filter-buttons {
            width: 100%;
            overflow-x: auto;
            padding-bottom: 8px;
          }
        }
      `}</style>
    </Layout>
  );
};

export default Calendar;