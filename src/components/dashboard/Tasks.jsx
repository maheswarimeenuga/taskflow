import React, { useState } from 'react';
import Layout from './Layout';
import { useHybridData } from '../../context/HybridDataContext';
import '../styles/dashboard.css';

const Tasks = () => {
  const { tasks, toggleTaskComplete, addTask, deleteTask, backendStatus, loading } = useHybridData();
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'medium',
    description: '',
    dueDate: ''
  });
  const [filter, setFilter] = useState('all');

  // Helper functions
  const isOverdue = (dateString) => {
    if (!dateString) return false;
    try {
      const dueDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < today;
    } catch (error) {
      return false;
    }
  };

  const isToday = (dateString) => {
    if (!dateString) return false;
    try {
      const date = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      date.setHours(0, 0, 0, 0);
      return date.getTime() === today.getTime();
    } catch (error) {
      return false;
    }
  };

  const formatDate = (dateString) => {
    try {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (newTask.title.trim() && newTask.priority) {
      try {
        await addTask({
          title: newTask.title,
          priority: newTask.priority,
          description: newTask.description,
          status: 'pending',
          date: new Date().toISOString().split('T')[0],
          dueDate: newTask.dueDate || null,
          createdAt: new Date().toISOString()
        });
        setNewTask({
          title: '',
          priority: 'medium',
          description: '',
          dueDate: ''
        });
        setShowAddTask(false);
      } catch (error) {
        alert('Error adding task. Please try again.');
      }
    } else {
      alert('Please fill in all required fields');
    }
  };

  const handleTaskToggle = async (taskId) => {
    try {
      await toggleTaskComplete(taskId);
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(taskId);
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (!task) return false;

    const validStatus = task.status === 'pending' || task.status === 'done';
    if (!validStatus) return false;

    if (filter === 'all') return true;
    if (filter === 'pending') return task.status === 'pending';
    if (filter === 'done') return task.status === 'done';
    if (filter === 'high') return task.priority === 'high' && validStatus;
    if (filter === 'medium') return task.priority === 'medium' && validStatus;
    if (filter === 'low') return task.priority === 'low' && validStatus;
    if (filter === 'overdue') return isOverdue(task.dueDate) && task.status === 'pending';
    if (filter === 'today') return isToday(task.dueDate) && task.status === 'pending';

    return true;
  });

  // Get counts for filters
  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const doneCount = tasks.filter(t => t.status === 'done').length;
  const overdueCount = tasks.filter(t => isOverdue(t.dueDate) && t.status === 'pending').length;
  const todayCount = tasks.filter(t => isToday(t.dueDate) && t.status === 'pending').length;

  if (loading) {
    return (
      <Layout>
        <div className="dashboard-header">
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">Loading your tasks...</p>
        </div>
        <div className="loading-spinner"></div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">Manage pending and completed tasks with due dates</p>
        <div className={`backend-status ${backendStatus}`}>
          {backendStatus === 'connected' ? '✓ Connected to Backend' : '⚠ Using Local Storage'}
        </div>
      </div>

      <div className="task-list">
        <div className="task-list-header">
          <h3>Tasks ({filteredTasks.length})</h3>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddTask(!showAddTask)}
          >
            {showAddTask ? 'Cancel' : '+ Add New Task'}
          </button>
        </div>

        {/* ADD TASK FORM */}
        {showAddTask && (
          <form onSubmit={handleAddTask} className="add-task-form">
            <div className="form-group">
              <input
                type="text"
                placeholder="Task Title *"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="form-input"
                autoFocus
                required
              />
            </div>
            <div className="form-group">
              <textarea
                placeholder="Description (optional)"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="form-input"
                rows="3"
              />
            </div>
            <div className="form-row">
              <div className="form-group half">
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>
              <div className="form-group half">
                <input
                  type="date"
                  placeholder="Due Date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Add Task
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowAddTask(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* QUICK FILTERS */}
        <div className="quick-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({tasks.filter(t => t.status === 'pending' || t.status === 'done').length})
          </button>
          <button
            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending ({pendingCount})
          </button>
          <button
            className={`filter-btn ${filter === 'done' ? 'active' : ''}`}
            onClick={() => setFilter('done')}
          >
            Completed ({doneCount})
          </button>
          <button
            className={`filter-btn ${filter === 'overdue' ? 'active' : ''}`}
            onClick={() => setFilter('overdue')}
          >
            Overdue ({overdueCount})
          </button>
          <button
            className={`filter-btn ${filter === 'today' ? 'active' : ''}`}
            onClick={() => setFilter('today')}
          >
            Due Today ({todayCount})
          </button>
        </div>

        {/* TASKS LIST - HORIZONTAL LAYOUT */}
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h4>No tasks found</h4>
            <p>{filter === 'all' ? 'Create your first task to get started!' : 'No tasks match this filter'}</p>
            {filter !== 'all' && (
              <button
                className="btn btn-secondary"
                onClick={() => setFilter('all')}
              >
                Show All Tasks
              </button>
            )}
            {filter === 'all' && tasks.length === 0 && (
              <button
                className="btn btn-primary"
                onClick={() => setShowAddTask(true)}
              >
                Create Your First Task
              </button>
            )}
          </div>
        ) : (
          <div className="tasks-container-horizontal">
            {filteredTasks.map((task) => {
              const isTaskOverdue = isOverdue(task.dueDate) && task.status === 'pending';
              const isDueToday = isToday(task.dueDate) && task.status === 'pending';

              return (
                <div key={task.id || task._id} className={`task-card ${task.status === 'done' ? 'completed' : ''}`}>
                  <div className="task-card-header">
                    <div className="task-title-container">
                      <input
                        type="checkbox"
                        className="task-checkbox-large"
                        checked={task.status === 'done'}
                        onChange={() => handleTaskToggle(task.id || task._id)}
                      />
                      <div className="task-main-info">
                        <h4 className={`task-title ${task.status === 'done' ? 'strikethrough' : ''}`}>
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="task-card-actions">
                      <button
                        className="btn-icon delete-btn"
                        onClick={(e) => handleDeleteTask(task.id || task._id, e)}
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* HORIZONTAL DETAILS ROW */}
                  <div className="task-details-row">
                    <div className="detail-item">
                      <span className="detail-label">Status:</span>
                      <span className={`detail-value status-badge ${task.status}`}>
                        {task.status === 'done' ? '✅ Completed' : '⏳ Pending'}
                      </span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Priority:</span>
                      <span className={`detail-value priority-badge ${task.priority}`}>
                        {task.priority === 'high' ? '🔴 High' :
                          task.priority === 'medium' ? '🟡 Medium' : '🟢 Low'}
                      </span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Due Date:</span>
                      <span className={`detail-value date-info ${isTaskOverdue ? 'overdue' : isDueToday ? 'today' : ''}`}>
                        {task.dueDate ? (
                          <>
                            📅 {formatDate(task.dueDate)}
                            {isTaskOverdue && <span className="urgency-badge overdue">OVERDUE</span>}
                            {isDueToday && <span className="urgency-badge today">TODAY</span>}
                          </>
                        ) : (
                          <span className="no-date">No due date</span>
                        )}
                      </span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Created:</span>
                      <span className="detail-value">
                        {task.createdAt ? formatDate(task.createdAt) : 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Tasks;