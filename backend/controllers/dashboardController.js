const pool = require('../config/db');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            const [[empCount]] = await pool.query(
                "SELECT COUNT(*) AS totalEmployees FROM users"
            );
            const [[taskStats]] = await pool.query(`
                SELECT 
                    COUNT(*) AS totalTasks,
                    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingTasks,
                    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressTasks,
                    SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedTasks
                FROM tasks
            `);
            const [recentTasks] = await pool.query(`
                SELECT 
                    t.id, 
                    t.title, 
                    u.name AS assigned_to_name, 
                    DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date, 
                    t.priority, 
                    t.status
                FROM tasks t
                JOIN users u ON t.assigned_to = u.id
                ORDER BY t.created_at DESC
                LIMIT 5
            `);

            return res.status(200).json({
                totalEmployees: empCount.totalEmployees || 0,
                totalTasks: Number(taskStats.totalTasks) || 0,
                pendingTasks: Number(taskStats.pendingTasks) || 0,
                inProgressTasks: Number(taskStats.inProgressTasks) || 0,
                completedTasks: Number(taskStats.completedTasks) || 0,
                recentTasks
            });
        } else {
            const [[taskStats]] = await pool.query(`
                SELECT 
                    COUNT(*) AS totalTasks,
                    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingTasks,
                    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressTasks,
                    SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedTasks
                FROM tasks
                WHERE assigned_to = ?
            `, [req.user.id]);

            const [recentTasks] = await pool.query(`
                SELECT 
                    id, 
                    title, 
                    description,
                    DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, 
                    priority, 
                    status
                FROM tasks
                WHERE assigned_to = ?
                ORDER BY due_date ASC
                LIMIT 5
            `, [req.user.id]);

            return res.status(200).json({
                totalTasks: Number(taskStats.totalTasks) || 0,
                pendingTasks: Number(taskStats.pendingTasks) || 0,
                inProgressTasks: Number(taskStats.inProgressTasks) || 0,
                completedTasks: Number(taskStats.completedTasks) || 0,
                recentTasks
            });
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Failed to retrieve dashboard statistics.' });
    }
};

module.exports = { getDashboardStats };