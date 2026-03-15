// src/context/AuthContext.jsx - FIXED VERSION
import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const savedUser = localStorage.getItem('taskflow_user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (err) {
        console.error('Error parsing user data:', err)
        localStorage.removeItem('taskflow_user')
      }
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('taskflow_user', JSON.stringify(userData))
  }

  const updateUserProfile = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('taskflow_user', JSON.stringify(updatedUser));
    return updatedUser;
  };

  const logout = () => {
    setUser(null)
    localStorage.removeItem('taskflow_user')
    localStorage.removeItem('token')
    // Clear all task-related localStorage
    localStorage.removeItem('taskflow_tasks')
    localStorage.removeItem('taskflow_events')
    localStorage.removeItem('taskflow_stats')
  }

  const value = {
    user,
    login,
    updateUserProfile,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}