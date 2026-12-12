const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
} = require('../controllers/taskController');

router.use(verifyToken);

router.get('/', getAllTasks);
router.get('/:id', getTaskById);
router.patch('/:id/status', updateTaskStatus);

router.post('/', requireAdmin, createTask);
router.put('/:id', requireAdmin, updateTask);
router.delete('/:id', requireAdmin, deleteTask);

module.exports = router;