import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/TempLayout';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { apiRequest } from '../services/api';

export default function TaskManagementPage() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (priorityFilter !== 'All') params.append('priority', priorityFilter);

      const queryString = params.toString() ? `?${params.toString()}` : '';
      const data = await apiRequest(`/tasks${queryString}`);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [search, statusFilter, priorityFilter]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete task "${title}"?`)) return;

    try {
      await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Layout title="Task Management">
      <div className="page-header">
        <h1>All Tasks</h1>
        <Link to="/admin/tasks/new" className="btn btn-primary">
          + Create Task
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Search & Filter Bar */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search tasks by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="All">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No matching tasks found.</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Assigned Employee</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{task.title}</div>
                      {task.description && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {task.description.length > 60
                            ? `${task.description.slice(0, 60)}...`
                            : task.description}
                        </div>
                      )}
                    </td>
                    <td>{task.assigned_to_name}</td>
                    <td>{task.due_date}</td>
                    <td><PriorityBadge priority={task.priority} /></td>
                    <td><StatusBadge status={task.status} /></td>
                    <td>
                      <div className="action-group">
                        <Link
                          to={`/admin/tasks/edit/${task.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(task.id, task.title)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}