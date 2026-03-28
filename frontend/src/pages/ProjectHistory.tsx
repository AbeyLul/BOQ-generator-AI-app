import { useFetch } from '../hooks/useFetch';
import { projectsAPI } from '../utils/api';
import { useState, useEffect } from 'react';
import { Calendar, FileText, User } from 'lucide-react';
import './ProjectHistory.css';

interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function ProjectHistory() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [sortBy, setSortBy] = useState<'created' | 'updated'>('updated');

  const { data, loading } = useFetch(
    () => projectsAPI.getAll(),
    []
  );

  useEffect(() => {
    if (data) {
      const sorted = [...data].sort((a, b) => {
        const dateA = new Date(sortBy === 'created' ? a.created_at : a.updated_at).getTime();
        const dateB = new Date(sortBy === 'created' ? b.created_at : b.updated_at).getTime();
        return dateB - dateA;
      });
      setProjects(sorted);
    }
  }, [data, sortBy]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
  };

  return (
    <div className="project-history">
      <div className="history-header">
        <h1>Project History</h1>
        <div className="sort-controls">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'created' | 'updated')}>
            <option value="updated">Last Modified</option>
            <option value="created">Date Created</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} className="empty-icon" />
          <p>No projects yet</p>
        </div>
      ) : (
        <div className="timeline">
          {projects.map((project, index) => (
            <div key={project.id} className="timeline-item">
              <div className="timeline-indicator">
                <div className="timeline-dot"></div>
                {index < projects.length - 1 && <div className="timeline-line"></div>}
              </div>
              <div className="timeline-content">
                <div className="history-card">
                  <div className="card-header">
                    <h3>{project.name}</h3>
                    <span className={`status status-${project.status}`}>
                      {project.status}
                    </span>
                  </div>

                  {project.description && (
                    <p className="card-description">{project.description}</p>
                  )}

                  <div className="card-info">
                    <div className="info-item">
                      <Calendar size={16} />
                      <div>
                        <span className="label">Created</span>
                        <span className="value">{formatDate(project.created_at)}</span>
                      </div>
                    </div>

                    <div className="info-item">
                      <Calendar size={16} />
                      <div>
                        <span className="label">Last Modified</span>
                        <span className="value">{getTimeAgo(project.updated_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card-footer">
                    <span className="project-id">Project #{project.id}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
