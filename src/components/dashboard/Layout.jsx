// src/components/dashboard/Layout.jsx - UPDATED FIXED VERSION
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import '../styles/dashboard.css';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebarToggle = (isOpen) => {
    setSidebarOpen(isOpen);
  };

  return (
    <div className={`dashboard-wrapper ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar onToggle={handleSidebarToggle} />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;