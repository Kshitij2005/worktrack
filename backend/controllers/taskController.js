const pool = require('../config/db');

// Helper: validate strict YYYY-MM-DD calendar date within current year (Jan 1 – Dec 31)
const isValidCurrentYearDate = (dateStr) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const currentYear = new Date().getFullYear();

    if (year !== currentYear || month < 1 || month > 12 || day < 1 || day > 31) {
        return false;
    }

    // Verify real calendar date (e.g., rejects Feb 30 or Apr 31)
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
};

// GET /api/tasks - Get tasks (Admins get all; Employees get only their own)
const getAllTasks = async (req, res) => {
    try {
        const { search, status, priority } = req.query;
        const conditions = [];
        const params = [];

        if (req.user.role !== 'admin') {
            conditions.push('t.assigned_to = ?');
            params.push(req.user.id);
        }

        if (search && search.trim() !== '') {
            conditions.push('t.title LIKE ?');
            params.push(`%${search.trim()}%`);
        }

        if (status && status !== 'All') {
            conditions.push('t.status = ?');
            params.push(status);
        }

        if (priority && priority !== 'All') {
            conditions.push('t.priority = ?');
            params.push(priority);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const query = `
            SELECT 
                t.id,
                t.title,
                t.description,
                t.assigned_to,
                u.name AS assigned_to_name,
                u.email AS assigned_to_email,
                DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
                t.priority,
                t.status,
                t.created_at
            FROM tasks t
            JOIN users u ON t.assigned_to = u.id
            ${whereClause}
            ORDER BY t.due_date ASC, t.created_at DESC
        `;

        const [rows] = await pool.query(query, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ message: 'Failed to retrieve tasks.' });
    }
};

// GET /api/tasks/:id - Get single task details
const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(
            `SELECT 
                t.id,
                t.title,
                t.description,
                t.assigned_to,
                u.name AS assigned_to_name,
                u.email AS assigned_to_email,
                DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
                t.priority,
                t.status,
                t.created_at
            FROM tasks t
            JOIN users u ON t.assigned_to = u.id
            WHERE t.id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }

        const task = rows[0];

        if (req.user.role !== 'admin' && task.assigned_to !== req.user.id) {
            return res.status(403).json({ message: 'Access denied to this task.' });
        }

        res.status(200).json(task);
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ message: 'Failed to retrieve task details.' });
    }
};

// POST /api/tasks - Create a new task (Admin only)
const createTask = async (req, res) => {
    try {
        const { title, description, assigned_to, due_date, priority, status } = req.body;

        if (!title || !assigned_to || !due_date) {
            return res.status(400).json({ message: 'Title, assigned employee, and due date are required.' });
        }

        if (!isValidCurrentYearDate(due_date)) {
            const currentYear = new Date().getFullYear();
            return res.status(400).json({
                message: `Invalid due date. Must be a valid date between ${currentYear}-01-01 and ${currentYear}-12-31.`
            });
        }

        const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [assigned_to]);
        if (userRows.length === 0) {
            return res.status(400).json({ message: 'Assigned employee does not exist.' });
        }

        const validPriority = ['Low', 'Medium', 'High'].includes(priority) ? priority : 'Medium';
        const validStatus = ['Pending', 'In Progress', 'Completed'].includes(status) ? status : 'Pending';

        const [result] = await pool.query(
            `INSERT INTO tasks (title, description, assigned_to, due_date, priority, status)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [title.trim(), description || '', assigned_to, due_date, validPriority, validStatus]
        );

        res.status(201).json({
            message: 'Task created successfully.',
            taskId: result.insertId
        });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ message: 'Failed to create task.' });
    }
};

// PUT /api/tasks/:id - Edit full task details (Admin only)
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, assigned_to, due_date, priority, status } = req.body;

        if (!title || !assigned_to || !due_date) {
            return res.status(400).json({ message: 'Title, assigned employee, and due date are required.' });
        }

        if (!isValidCurrentYearDate(due_date)) {
            const currentYear = new Date().getFullYear();
            return res.status(400).json({
                message: `Invalid due date. Must be a valid date between ${currentYear}-01-01 and ${currentYear}-12-31.`
            });
        }

        const [existing] = await pool.query('SELECT id FROM tasks WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }

        const validPriority = ['Low', 'Medium', 'High'].includes(priority) ? priority : 'Medium';
        const validStatus = ['Pending', 'In Progress', 'Completed'].includes(status) ? status : 'Pending';

        await pool.query(
            `UPDATE tasks 
             SET title = ?, description = ?, assigned_to = ?, due_date = ?, priority = ?, status = ?
             WHERE id = ?`,
            [title.trim(), description || '', assigned_to, due_date, validPriority, validStatus, id]
        );

        res.status(200).json({ message: 'Task updated successfully.' });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ message: 'Failed to update task.' });
    }
};

// PATCH /api/tasks/:id/status - Update task status
const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ['Pending', 'In Progress', 'Completed'];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value.' });
        }

        const [rows] = await pool.query('SELECT assigned_to FROM tasks WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }

        if (req.user.role !== 'admin' && rows[0].assigned_to !== req.user.id) {
            return res.status(403).json({ message: 'You can only update your own assigned tasks.' });
        }

        await pool.query('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);

        res.status(200).json({ message: 'Task status updated.', status });
    } catch (error) {
        console.error('Error updating task status:', error);
        res.status(500).json({ message: 'Failed to update task status.' });
    }
};

// DELETE /api/tasks/:id - Delete task (Admin only)
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }

        res.status(200).json({ message: 'Task deleted successfully.' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ message: 'Failed to delete task.' });
    }
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
};