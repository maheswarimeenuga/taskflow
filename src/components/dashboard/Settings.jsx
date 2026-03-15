// src/components/dashboard/Settings.jsx - SIMPLIFIED VERSION
import React, { useState } from 'react';
import Layout from './Layout';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, RefreshCw, Trash2, Key, LogOut, AlertTriangle } from 'lucide-react';
import '../styles/dashboard.css';

const Settings = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [passwordVisible, setPasswordVisible] = useState(false);
  
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    gmailConnected: false,
    gmailEmail: user?.email || '',
    autoSync: true
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    if (formData.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }
    // In a real app, you would call an API here
    alert('Password changed successfully!');
    setFormData(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleGmailConnect = () => {
    setFormData(prev => ({
      ...prev,
      gmailConnected: !prev.gmailConnected
    }));
    alert(formData.gmailConnected ? 'Gmail disconnected' : 'Gmail connected successfully!');
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure? This will delete all locally stored tasks and data.')) {
      localStorage.removeItem('taskflow_tasks');
      localStorage.removeItem('taskflow_events');
      localStorage.removeItem('taskflow_stats');
      alert('Local data cleared. Page will refresh.');
      window.location.reload();
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Reset all settings to default? This cannot be undone.')) {
      localStorage.clear();
      alert('All settings reset. Page will reload.');
      window.location.reload();
    }
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: <Key size={18} /> },
    { id: 'gmail', label: 'Gmail', icon: <Mail size={18} /> },
    { id: 'reset', label: 'Reset', icon: <RefreshCw size={18} /> }
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and preferences</p>
        </div>
        <div className="user-status">
          <div className="user-avatar-small">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
          <span>{user?.name || user?.email || 'User'}</span>
        </div>
      </div>

      <div className="dashboard-grid settings-grid">
        {/* Sidebar Tabs */}
        <div className="settings-sidebar">
          <div className="sidebar-card">
            <div className="sidebar-tabs">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  className={`sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
            
            <div className="sidebar-footer">
              <button className="btn btn-secondary logout-btn" onClick={logout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="settings-main">
          <div className="settings-card">
            {/* Account Tab - Change Password */}
            {activeTab === 'account' && (
              <>
                <h2 className="section-title">
                  <Key size={20} />
                  Account Settings
                </h2>
                
                <form onSubmit={handlePasswordChange} className="password-form">
                  <div className="form-section">
                    <h3>Change Password</h3>
                    <div className="form-group">
                      <label>Current Password</label>
                      <div className="password-input">
                        <input
                          type={passwordVisible ? 'text' : 'password'}
                          name="currentPassword"
                          value={formData.currentPassword}
                          onChange={handleInputChange}
                          placeholder="Enter current password"
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                        >
                          {passwordVisible ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>New Password</label>
                      <div className="password-input">
                        <input
                          type={passwordVisible ? 'text' : 'password'}
                          name="newPassword"
                          value={formData.newPassword}
                          onChange={handleInputChange}
                          placeholder="Enter new password"
                          required
                        />
                      </div>
                      <div className="password-hint">
                        Must be at least 8 characters
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <div className="password-input">
                        <input
                          type={passwordVisible ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="Confirm new password"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      <Lock size={16} />
                      Update Password
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* Gmail Tab */}
            {activeTab === 'gmail' && (
              <>
                <h2 className="section-title">
                  <Mail size={20} />
                  Gmail Integration
                </h2>
                
                <div className="gmail-section">
                  <div className="gmail-status">
                    <div className={`status-indicator ${formData.gmailConnected ? 'connected' : 'disconnected'}`}>
                      <div className="status-dot"></div>
                      <span>{formData.gmailConnected ? 'Connected to Gmail' : 'Not Connected'}</span>
                    </div>
                    
                    <div className="gmail-info">
                      <p>Connect your Gmail account to:</p>
                      <ul>
                        <li>Create tasks from emails</li>
                        <li>Sync calendar events</li>
                        <li>Get email notifications</li>
                      </ul>
                    </div>
                    
                    <button 
                      className={`btn ${formData.gmailConnected ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={handleGmailConnect}
                    >
                      <Mail size={16} />
                      {formData.gmailConnected ? 'Disconnect Gmail' : 'Connect Gmail'}
                    </button>
                  </div>
                  
                  {formData.gmailConnected && (
                    <div className="gmail-settings">
                      <div className="form-group">
                        <label>Connected Email</label>
                        <input
                          type="email"
                          value={formData.gmailEmail}
                          readOnly
                          className="readonly-input"
                        />
                      </div>
                      
                      <div className="toggle-group">
                        <div className="toggle-info">
                          <h4>Auto Sync</h4>
                          <p>Automatically sync tasks and events</p>
                        </div>
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            name="autoSync"
                            checked={formData.autoSync}
                            onChange={handleInputChange}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Reset Tab */}
            {activeTab === 'reset' && (
              <>
                <h2 className="section-title">
                  <RefreshCw size={20} />
                  Reset & Clear Data
                </h2>
                
                <div className="reset-section">
                  <div className="reset-option warning">
                    <div className="reset-icon">
                      <Trash2 size={24} />
                    </div>
                    <div className="reset-info">
                      <h3>Clear Local Data</h3>
                      <p>Delete all locally stored tasks, events, and statistics. This action cannot be undone.</p>
                    </div>
                    <button 
                      className="btn btn-danger"
                      onClick={handleClearData}
                    >
                      <Trash2 size={16} />
                      Clear Data
                    </button>
                  </div>
                  
                  <div className="reset-option danger">
                    <div className="reset-icon">
                      <AlertTriangle size={24} />
                    </div>
                    <div className="reset-info">
                      <h3>Reset All Settings</h3>
                      <p>Reset everything to default settings and clear all data. This will log you out.</p>
                    </div>
                    <button 
                      className="btn btn-danger"
                      onClick={handleResetSettings}
                    >
                      <RefreshCw size={16} />
                      Reset Everything
                    </button>
                  </div>
                  
                  <div className="reset-note">
                    <p><strong>Note:</strong> These actions only affect data stored in this browser. Your account credentials will remain safe.</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;