const bcrypt = require('bcrypt');
const pool = require('../config/db');

// GET /api/employees - Get all employees (with count of assigned tasks)
const getAllEmployees = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                u.id, 
                u.name, 
                u.email, 
                u.role, 
                u.created_at,
                COUNT(t.id) AS task_count
            FROM users u
            LEFT JOIN tasks t ON u.id = t.assigned_to
            WHERE u.role = 'employee'
            GROUP BY u.id
            ORDER BY u.created_at DESC
        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ message: 'Failed to retrieve employees.' });
    }
};

// POST /api/employees - Add a new employee
const createEmployee = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' });
        }

        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'An account with this email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role === 'admin' ? 'admin' : 'employee';

        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name.trim(), email.trim(), hashedPassword, userRole]
        );

        res.status(201).json({
            message: 'Employee created successfully.',
            employee: {
                id: result.insertId,
                name: name.trim(),
                email: email.trim(),
                role: userRole
            }
        });
    } catch (error) {
        console.error('Error creating employee:', error);
        res.status(500).json({ message: 'Failed to create employee.' });
    }
};

// PUT /api/employees/:id - Update employee details
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, password } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: 'Name and email are required.' });
        }

        const [existingUser] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        if (existingUser.length === 0) {
            return res.status(404).json({ message: 'Employee not found.' });
        }

        const [emailCheck] = await pool.query(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [email.trim(), id]
        );
        if (emailCheck.length > 0) {
            return res.status(409).json({ message: 'Email is already in use by another account.' });
        }

        const updatedRole = role === 'admin' ? 'admin' : 'employee';

        if (password && password.trim() !== '') {
            const hashedPassword = await bcrypt.hash(password, 10);
            await pool.query(
                'UPDATE users SET name = ?, email = ?, role = ?, password = ? WHERE id = ?',
                [name.trim(), email.trim(), updatedRole, hashedPassword, id]
            );
        } else {
            await pool.query(
                'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
                [name.trim(), email.trim(), updatedRole, id]
            );
        }

        res.status(200).json({
            message: 'Employee updated successfully.',
            employee: { id: Number(id), name: name.trim(), email: email.trim(), role: updatedRole }
        });
    } catch (error) {
        console.error('Error updating employee:', error);
        res.status(500).json({ message: 'Failed to update employee.' });
    }
};

// DELETE /api/employees/:id - Delete employee
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM users WHERE id = ? AND role = ?', [id, 'employee']);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Employee not found or cannot delete admin account.' });
        }

        res.status(200).json({ message: 'Employee deleted successfully.' });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ message: 'Failed to delete employee.' });
    }
};

module.exports = {
    getAllEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
};