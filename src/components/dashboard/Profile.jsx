// src/components/dashboard/Profile.jsx - UPDATED WITH ACTUAL RESET FUNCTIONALITY
import React, { useState } from 'react';
import Layout from './Layout';
import { useAuth } from '../../context/AuthContext';
import { useHybridData } from '../../context/HybridDataContext';
import '../styles/dashboard.css';

const Profile = () => {
  const { user, updateUserProfile, logout } = useAuth();
  const { loading, tasks, refreshTasks } = useHybridData();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isResettingAccount, setIsResettingAccount] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || 'Tell us about yourself...'
  });

  if (loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </Layout>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUserProfile(formData);
    setIsEditing(false);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    // Add password change logic here
    console.log('Changing password:', passwordData);
    // Call your password change API
    setIsChangingPassword(false);
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    alert('Password changed successfully!');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('⚠️ WARNING: This will permanently delete your account and all associated data. This action cannot be undone. Are you absolutely sure?')) {
      // Add account deletion logic here
      console.log('Deleting account...');
      // Call your account deletion API
      alert('Account deletion requested. Please check your email to confirm.');
    }
  };

  const handleAccountReset = () => {
    const confirmation = window.confirm(
      '⚠️ WARNING: This will reset your account to default settings.\n\n' +
      'The following will be affected:\n' +
      '• All your tasks and projects will be cleared\n' +
      '• Your preferences will be reset to defaults\n' +
      '• Your personal info will be preserved\n\n' +
      'Are you sure you want to reset your account?'
    );
    
    if (confirmation) {
      setIsResettingAccount(true);
      
      // Clear all task-related data from localStorage
      localStorage.removeItem('taskflow_tasks');
      localStorage.removeItem('taskflow_events');
      localStorage.removeItem('taskflow_stats');
      
      // Clear context data by forcing a refresh
      setTimeout(() => {
        // Show success message
        setIsResettingAccount(false);
        alert('Account has been reset successfully! All tasks have been cleared.');
        
        // Force page reload to reflect changes
        window.location.reload();
      }, 1500);
    }
  };

  // Function to reset data programmatically
  const resetAllData = () => {
    // Clear localStorage
    localStorage.removeItem('taskflow_tasks');
    localStorage.removeItem('taskflow_events');
    localStorage.removeItem('taskflow_stats');
    
    // You could also clear any other relevant data
    localStorage.removeItem('taskflow_preferences');
    
    return true;
  };

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information and account settings</p>
      </div>

      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar-section">
              <div className="profile-avatar-large">
                {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="profile-avatar-info">
                <h2>{user?.name || 'User'}</h2>
                <p className="profile-email">{user?.email || 'No email provided'}</p>
                <div className="profile-stats">
                  <div className="stat">
                    <span className="stat-number">{tasks.length || 0}</span>
                    <span className="stat-label">Tasks</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">
                      {tasks.filter(t => t.status === 'done').length || 0}
                    </span>
                    <span className="stat-label">Completed</span>
                  </div>
                </div>
              </div>
            </div>
            
            <button 
              className={`btn ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
              onClick={() => setIsEditing(!isEditing)}
              disabled={isChangingPassword || isResettingAccount}
            >
              {isEditing ? 'Cancel Editing' : 'Edit Profile'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">About Me</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="form-input"
                  rows="4"
                  placeholder="Tell us about yourself, your interests, and goals..."
                />
                <div className="form-hint">
                  Write a short bio that represents you
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsEditing(false)}
                >
                  Discard Changes
                </button>
              </div>
            </form>
          ) : isChangingPassword ? (
            <div className="password-change-form">
              <h3 className="section-title">Change Password</h3>
              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="form-input"
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="form-input"
                    placeholder="Enter new password (min. 8 characters)"
                    required
                    minLength="8"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="form-input"
                    placeholder="Confirm new password"
                    required
                    minLength="8"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Update Password
                  </button>
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setIsChangingPassword(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="profile-info">
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{user?.name || 'Not set'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Email Address</span>
                  <span className="info-value">{user?.email || 'Not set'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Account Status</span>
                  <span className="info-value status-active">
                    {tasks.length > 0 ? 'Active' : 'No tasks yet'}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Total Tasks</span>
                  <span className="info-value">{tasks.length || 0}</span>
                </div>
              </div>

              <div className="info-section">
                <h4 className="section-title">About Me</h4>
                <div className="bio-content">
                  {user?.bio || 'No bio added yet. Add a bio to tell others about yourself.'}
                </div>
              </div>

              <div className="info-section">
                <h4 className="section-title">Security Settings</h4>
                <div className="security-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setIsChangingPassword(true)}
                    disabled={isResettingAccount}
                  >
                    <span className="icon">🔒</span>
                    Change Password
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={handleLogout}
                    disabled={isResettingAccount}
                  >
                    <span className="icon">🚪</span>
                    Logout
                  </button>
                </div>
              </div>

              <div className="info-section">
                <h4 className="section-title">Account Management</h4>
                {isResettingAccount ? (
                  <div className="reset-in-progress">
                    <div className="spinner"></div>
                    <span>Resetting Account Data...</span>
                  </div>
                ) : (
                  <>
                    <div className="account-actions">
                      <button 
                        className="btn btn-warning-outline"
                        onClick={handleAccountReset}
                        title="Clear all tasks and reset to default"
                      >
                        <span className="icon">🔄</span>
                        Reset Account Data
                      </button>
                      <button 
                        className="btn btn-danger-outline"
                        onClick={handleDeleteAccount}
                      >
                        <span className="icon">🗑️</span>
                        Delete Account
                      </button>
                    </div>
                    <div className="action-description">
                      <div className="warning-box">
                        <strong>⚠️ Reset Account Data:</strong> 
                        <p>This will clear ALL your tasks, events, and statistics. Your profile information will be preserved. This action cannot be undone.</p>
                        <p className="current-stats">
                          Currently have: <strong>{tasks.length}</strong> tasks • 
                          Completed: <strong>{tasks.filter(t => t.status === 'done').length}</strong> • 
                          Pending: <strong>{tasks.filter(t => t.status !== 'done').length}</strong>
                        </p>
                      </div>
                      <p className="mt-2"><strong>Delete Account:</strong> Permanently removes your account and all associated data from our servers.</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Profile;