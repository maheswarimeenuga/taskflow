// src/components/dashboard/Sidebar.jsx - UPDATED FIXED VERSION
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const sidebarRef = useRef(null);
  const hamburgerRef = useRef(null);

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/tasks', label: 'My Tasks', icon: '✅' },
    { path: '/calendar', label: 'Calendar', icon: '📅' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ];

  // Notify parent component when sidebar state changes
  useEffect(() => {
    if (onToggle) {
      onToggle(isOpen);
    }
  }, [isOpen, onToggle]);

  // Simple toggle function
  const toggleSidebar = () => {
    console.log('Toggle sidebar - current:', isOpen);
    setIsOpen(!isOpen);
  };

  // Close sidebar function
  const closeSidebar = () => {
    console.log('Closing sidebar');
    setIsOpen(false);
  };

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't close if clicking on hamburger
      if (hamburgerRef.current && hamburgerRef.current.contains(event.target)) {
        return;
      }
      
      // Close if clicking outside sidebar
      if (isOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        closeSidebar();
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        closeSidebar();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNavigation = (path) => {
    navigate(path);
    closeSidebar(); // ALWAYS close after navigation
  };

  return (
    <>
      {/* Hamburger Menu Button - ALWAYS VISIBLE */}
      <div 
        ref={hamburgerRef}
        className="hamburger-menu" 
        onClick={toggleSidebar}
      >
        <div className={`hamburger-line ${isOpen ? 'open' : ''}`}></div>
        <div className={`hamburger-line ${isOpen ? 'open' : ''}`}></div>
        <div className={`hamburger-line ${isOpen ? 'open' : ''}`}></div>
      </div>

      {/* Overlay - Shows when sidebar is open */}
      {isOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar - Only shows when isOpen is true */}
      <div 
        ref={sidebarRef} 
        className={`sidebar ${isOpen ? 'open' : ''}`}
      >
        <div className="sidebar-header">
          <h1>TaskFlow</h1>
          <button 
            className="close-btn" 
            onClick={closeSidebar}
          >
            ×
          </button>
        </div>
        
        <ul className="nav-menu">
          {menuItems.map((item) => (
            <li 
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => handleNavigation(item.path)}
            >
              <span style={{ marginRight: '10px', fontSize: '18px' }}>{item.icon}</span>
              {item.label}
            </li>
          ))}
        </ul>
        
        <div className="user-info">
          <div className="user-name">{user?.name || 'John Doe'}</div>
          <div className="user-email">{user?.email || 'john@taskflow.com'}</div>
          <button 
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;