// routes/task.routes.js
const express = require('express');
const router = express.Router();
const { createTaskController } = require('../controllers/task/createTask');
const { listTasksController } = require('../controllers/task/listTasks');
const { updateTaskController } = require('../controllers/task/updateTask');
const { authenticateToken } = require('../middleware/auth'); // your existing guard
const { getTaskByIdController } = require('../controllers/task/getTaskById'); 
const { requestTaskExtensionController } = require('../controllers/task/requestTaskExtension');
const { reviewTaskExtensionController } = require('../controllers/task/reviewTaskExtension');
const { cancelTaskExtensionController } = require('../controllers/task/cancelTaskExtension');


router.post('/', authenticateToken, createTaskController);
router.get('/', authenticateToken, listTasksController);
router.get('/:id', authenticateToken, getTaskByIdController); 
router.patch('/:id', authenticateToken, updateTaskController);

// Task deadline extension routes (no RBAC required; service enforces assignee/creator)
router.post('/:id/extensions', authenticateToken, requestTaskExtensionController);
router.patch('/:id/extensions/:extensionId/review', authenticateToken, reviewTaskExtensionController);
router.patch('/:id/extensions/:extensionId/cancel', authenticateToken, cancelTaskExtensionController);

module.exports = router;