import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Layout from '../components/TempLayout';
import { apiRequest } from '../services/api';

export default function TaskFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  // Restrict dates to Jan 1 – Dec 31 of the current year
  const currentYear = new Date().getFullYear();
  const minDate = `${currentYear}-01-01`;
  const maxDate = `${currentYear}-12-31`;

  const [employees, setEmployees] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const empData = await apiRequest('/employees');
        setEmployees(empData);

        if (isEditMode) {
          const taskData = await apiRequest(`/tasks/${id}`);
          setTitle(taskData.title);
          setDescription(taskData.description || '');
          setAssignedTo(String(taskData.assigned_to));
          setDueDate(taskData.due_date);
          setPriority(taskData.priority);
          setStatus(taskData.status);
        } else if (empData.length > 0) {
          setAssignedTo(String(empData[0].id));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadFormData();
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !assignedTo || !dueDate) {
      setError('Title, assigned employee, and due date are required.');
      return;
    }

    if (dueDate < minDate || dueDate > maxDate) {
      setError(`Due date must be between 01 Jan ${currentYear} and 31 Dec ${currentYear}.`);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        assigned_to: Number(assignedTo),
        due_date: dueDate,
        priority,
        status,
      };

      if (isEditMode) {
        await apiRequest(`/tasks/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/tasks', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      navigate('/admin/tasks');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout pageTitle={isEditMode ? 'Edit Task' : 'Create Task'}>
        <p style={{ color: 'var(--text-muted)' }}>Loading form...</p>
      </Layout>
    );
  }

  return (
    <Layout pageTitle={isEditMode ? 'Edit Task' : 'Create Task'}>
      <div className="page-header">
        <h2>{isEditMode ? 'Edit Task Details' : 'Create New Task'}</h2>
        <Link to="/admin/tasks" className="btn btn-secondary">
          Back to Tasks
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ maxWidth: '680px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Task Title</label>
            <input
              id="title"
              type="text"
              placeholder="e.g., Prepare Q4 Client Report"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              placeholder="Describe deliverables, instructions, or links..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label htmlFor="assigned_to">Assign To</label>
              <select
                id="assigned_to"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="due_date">Due Date ({currentYear})</label>
              <input
                id="due_date"
                type="date"
                min={minDate}
                max={maxDate}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Task'}
            </button>
            <Link to="/admin/tasks" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </Layout>
  );
}