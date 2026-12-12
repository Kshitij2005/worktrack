import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/TempLayout';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    recentTasks: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchMyStats() {
      try {
        const data = await apiRequest('/dashboard/stats');
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMyStats();
  }, []);

  return (
    <Layout title="Employee Dashboard">
      <div className="page-header">
        <h1>Welcome back, {user?.name}</h1>
        <Link to="/employee/tasks" className="btn btn-primary">
          Manage My Tasks
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading your dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Assigned Tasks</div>
              <div className="stat-value">{stats.totalTasks}</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{stats.pendingTasks}</div>
            </div>
            <div className="stat-card secondary">
              <div className="stat-label">In Progress</div>
              <div className="stat-value">{stats.inProgressTasks}</div>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Completed</div>
              <div className="stat-value">{stats.completedTasks}</div>
            </div>
          </div>

          <div className="card">
            <div className="page-header" style={{ marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.1rem' }}>Upcoming Assigned Tasks</h2>
              <Link to="/employee/tasks" className="btn btn-secondary btn-sm">
                View All My Tasks
              </Link>
            </div>

            {stats.recentTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>You have no assigned tasks right now.</p>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Due Date</th>
                      <th>Priority</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentTasks.map((task) => (
                      <tr key={task.id}>
                        <td style={{ fontWeight: 600 }}>{task.title}</td>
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