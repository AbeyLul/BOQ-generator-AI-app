import { useLocation, Link } from 'react-router-dom';
import { Menu, Home, FileText, DollarSign, Clock, LogOut } from 'lucide-react';
import { useState } from 'react';
import './Layout.css';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const location = useLocation();

  const navigationItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/unit-rates', label: 'Unit Rates', icon: DollarSign },
    { path: '/history', label: 'Project History', icon: Clock },
  ];

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <FileText size={32} className="logo-icon" />
          {sidebarOpen && <h1 className="logo-text">BOQ Generator</h1>}
        </div>

        <nav className="sidebar-nav">
          {navigationItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`nav-item ${location.pathname === path ? 'active' : ''}`}
              title={!sidebarOpen ? label : ''}
            >
              <Icon size={20} />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item logout-btn" title="Logout">
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-container">
        {/* Top Bar */}
        <header className="top-bar">
          <button
            className="toggle-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <Menu size={24} />
          </button>
          <h2 className="page-title">AI BOQ Generator Pro</h2>
          <div className="top-bar-right"></div>
        </header>

        {/* Content Area */}
        <main className="content">
          {children}
        </main>
      </div>
    </div>
  );
}
