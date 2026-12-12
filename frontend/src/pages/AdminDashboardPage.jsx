import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/TempLayout';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { apiRequest } from '../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    recentTasks: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiRequest('/dashboard/stats');
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <Layout title="Admin Dashboard">
      <div className="page-header">
        <h1>Overview</h1>
        <Link to="/admin/tasks/new" className="btn btn-primary">
          + Create Task
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{stats.totalEmployees}</div>
            </div>
            <div className="stat-card secondary">
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">{stats.totalTasks}</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-label">Pending Tasks</div>
              <div className="stat-value">{stats.pendingTasks}</div>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Completed Tasks</div>
              <div className="stat-value">{stats.completedTasks}</div>
            </div>
          </div>

          <div className="card">
            <div className="page-header" style={{ marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.1rem' }}>Recently Created Tasks</h2>
              <Link to="/admin/tasks" className="btn btn-secondary btn-sm">
                View All Tasks
              </Link>
            </div>

            {stats.recentTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No tasks created yet.</p>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Assigned To</th>
                      <th>Due Date</th>
                      <th>Priority</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentTasks.map((task) => (
                      <tr key={task.id}>
                        <td style={{ fontWeight: 600 }}>{task.title}</td>
                        <td>{task.assigned_to_name}</td>
                        <td>{task.due_date}</td>
                        <td><PriorityBadge priority={task.priority} /></td>
                        <td><StatusBadge status={task.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}