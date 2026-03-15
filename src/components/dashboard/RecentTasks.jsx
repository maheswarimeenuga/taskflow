// src/components/dashboard/RecentTasks.jsx (Updated - Simplified Version)
import React, { useState } from 'react';
import Layout from './Layout';
import { useData } from '../../context/DataContext';
import '../styles/dashboard.css';

const RecentTasks = () => {
  const { tasks, toggleTaskComplete, addTask } = useData();
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'medium'
  });

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTask.title.trim() && newTask.priority) {
      addTask({
        title: newTask.title,
        priority: newTask.priority,
        status: 'pending',
        assignee: 'You',
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      });
      setNewTask({ title: '', priority: 'medium' });
      setShowAddTask(false);
    } else {
      alert('Please fill in all fields');
    }
  };

  const handleTaskToggle = (taskId) => {
    toggleTaskComplete(taskId);
  };

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">Manage and track all your tasks in one place</p>
      </div>
      
      <div className="task-list">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '25px' 
        }}>
          <h3>All Tasks ({tasks.length})</h3>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddTask(!showAddTask)}
          >
            + Add New Task
          </button>
        </div>

        {/* SIMPLIFIED ADD TASK FORM - NO CATEGORY */}
        {showAddTask && (
          <form onSubmit={handleAddTask} style={{ 
            marginBottom: '30px',
            padding: '20px',
            background: 'rgba(79, 70, 229, 0.05)',
            borderRadius: '12px',
            border: '1px solid rgba(79, 70, 229, 0.1)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ marginBottom: '15px' }}>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'border-color 0.3s'
                }}
                autoFocus
                onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              >
                <option value="">Select Priority</option>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Add Task
              </button>
              <button 
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowAddTask(false)}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        
        {/* TASK LIST - SIMPLIFIED (NO CATEGORY) */}
        {tasks.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '60px 20px',
            color: '#64748b'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>📋</div>
            <h3 style={{ marginBottom: '10px', color: '#475569' }}>No tasks yet</h3>
            <p>Add your first task to get started!</p>
            <button 
              className="btn btn-primary"
              style={{ marginTop: '20px' }}
              onClick={() => setShowAddTask(true)}
            >
              + Create Your First Task
            </button>
          </div>
        ) : (
          <>
            {tasks.map((task) => (
              <div key={task.id} className="task-item">
                <input 
                  type="checkbox" 
                  className="task-checkbox" 
                  checked={task.status === 'done'}
                  onChange={() => handleTaskToggle(task.id)}
                />
                <div className="task-content">
                  <div className="task-title" style={{ 
                    textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    opacity: task.status === 'done' ? 0.6 : 1
                  }}>
                    {task.title}
                  </div>
                  <div className="task-meta">
                    {task.date && <span className="task-date">📅 {formatDate(task.date)}</span>}
                    {task.assignee && <span className="task-assignee">👤 {task.assignee}</span>}
                    <span className={`task-status status-${task.status}`}>
                      {task.status === 'in-progress' ? 'In Progress' : task.status}
                    </span>
                    <span className={`task-status priority-${task.priority}`}>
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* QUICK FILTERS */}
        {tasks.length > 0 && (
          <div style={{ 
            marginTop: '30px',
            paddingTop: '20px',
            borderTop: '1px solid #e2e8f0'
          }}>
            <h4 style={{ marginBottom: '15px', color: '#475569' }}>Quick Filters</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" style={{ fontSize: '13px' }}>
                Show: All ({tasks.length})
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '13px' }}>
                Pending ({tasks.filter(t => t.status === 'pending').length})
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '13px' }}>
                In Progress ({tasks.filter(t => t.status === 'in-progress').length})
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '13px' }}>
                Completed ({tasks.filter(t => t.status === 'done').length})
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '13px' }}>
                High Priority ({tasks.filter(t => t.priority === 'high').length})
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

// Helper function
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default RecentTasks;