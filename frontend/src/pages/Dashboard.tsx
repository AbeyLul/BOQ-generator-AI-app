import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Folder, Calendar } from 'lucide-react';
import { projectsAPI } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import toast from 'react-hot-toast';
import './Dashboard.css';

interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const { data, loading, error } = useFetch(
    () => projectsAPI.getAll(),
    []
  );

  useEffect(() => {
    if (data) {
      setProjects(data);
    }
  }, [data]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) {
      toast.error('Project name is required');
      return;
    }

    try {
      const response = await projectsAPI.create({
        name: newProject.name,
        description: newProject.description,
        status: 'draft',
      });
      setProjects([response.data, ...projects]);
      setNewProject({ name: '', description: '' });
      setShowForm(false);
      toast.success('Project created successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create project');
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectsAPI.delete(id);
        setProjects(projects.filter(p => p.id !== id));
        toast.success('Project deleted');
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Failed to delete project');
      }
    }
  };

  const handleEditProject = (id: number) => {
    navigate(`/boq/${id}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Projects</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={20} />
          New Project
        </button>
      </div>

      {showForm && (
        <div className="create-form-container">
          <form onSubmit={handleCreateProject} className="create-form">
            <div className="form-group">
              <label htmlFor="name">Project Name *</label>
              <input
                type="text"
                id="name"
                value={newProject.name}
                onChange={(e) =>
                  setNewProject({ ...newProject, name: e.target.value })
                }
                placeholder="Enter project name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={newProject.description}
                onChange={(e) =>
                  setNewProject({ ...newProject, description: e.target.value })
                }
                placeholder="Enter project description (optional)"
                rows={3}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Create Project
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <Folder size={48} className="empty-icon" />
          <p>No projects yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-header">
                <h3>{project.name}</h3>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteProject(project.id)}
                  title="Delete project"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              {project.description && (
                <p className="project-description">{project.description}</p>
              )}
              <div className="project-meta">
                <span className={`status status-${project.status}`}>
                  {project.status}
                </span>
                <div className="project-date">
                  <Calendar size={14} />
                  {formatDate(project.created_at)}
                </div>
              </div>
              <button
                className="btn btn-block btn-primary"
                onClick={() => handleEditProject(project.id)}
              >
                Edit BOQ
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
