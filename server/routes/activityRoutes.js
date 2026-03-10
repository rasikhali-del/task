const router = require('express').Router();
const { getActivitiesByTask, getActivitiesByProject } = require('../controllers/activityController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/task/:taskId', getActivitiesByTask);
router.get('/project/:projectId', getActivitiesByProject);

module.exports = router;
