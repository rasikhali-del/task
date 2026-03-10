const router = require('express').Router();
const {
  createTask,
  getTasksByProject,
  getMyTasks,
  getTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', createTask);
router.get('/my', getMyTasks);
router.get('/project/:projectId', getTasksByProject);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', deleteTask);

module.exports = router;
