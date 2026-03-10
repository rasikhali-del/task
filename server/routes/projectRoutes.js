const router = require('express').Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  inviteUser,
  removeMember,
} = require('../controllers/projectController');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/invite', inviteUser);
router.delete('/:id/members/:userId', removeMember);

module.exports = router;
