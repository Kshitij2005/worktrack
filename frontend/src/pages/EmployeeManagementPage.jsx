import { useState, useEffect } from 'react';
import Layout from '../components/TempLayout';
import { apiRequest } from '../services/api';

export default function EmployeeManagementPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state for Add / Edit
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    try {
      const data = await apiRequest('/employees');
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('employee');
  };

  const handleEditClick = (emp) => {
    setError('');
    setSuccess('');
    setEditingId(emp.id);
    setName(emp.name);
    setEmail(emp.email);
    setPassword(''); // Leave blank unless changing password
    setRole(emp.role);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    if (!editingId && !password.trim()) {
      setError('Password is required when adding a new employee.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await apiRequest(`/employees/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({ name, email, role, password }),
        });
        setSuccess('Employee updated successfully.');
      } else {
        await apiRequest('/employees', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, role }),
        });
        setSuccess('Employee added successfully.');
      }

      resetForm();
      fetchEmployees();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, empName) => {
    if (!window.confirm(`Delete employee "${empName}"? Their assigned tasks will also be removed.`)) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      await apiRequest(`/employees/${id}`, { method: 'DELETE' });
      setSuccess('Employee deleted.');
      if (editingId === id) resetForm();
      fetchEmployees();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Layout title="Employee Management">
      <div className="page-header">
        <h1>Employees</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add / Edit Employee Form Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>
          {editingId ? 'Edit Employee' : 'Add New Employee'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="e.g., Rohan Verma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="rohan@worktrack.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                {editingId ? 'New Password (leave blank to keep current)' : 'Initial Password'}
              </label>
              <input
                type="password"
                placeholder={editingId ? '••••••••' : 'Enter password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="action-group">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Update Employee' : 'Add Employee'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Employees List Table */}
      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>All Employees</h2>

        {loading ? (
          <p>Loading employees...</p>
        ) : employees.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No employees found.</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Assigned Tasks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td style={{ fontWeight: 600 }}>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{emp.role}</td>
                    <td>{emp.task_count}</td>
                    <td>
                      <div className="action-group">
                        <button
                          onClick={() => handleEditClick(emp)}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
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