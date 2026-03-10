const router = require('express').Router();
const { addComment, getCommentsByTask, deleteComment } = require('../controllers/commentController');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', addComment);
router.get('/task/:taskId', getCommentsByTask);
router.delete('/:id', deleteComment);

module.exports = router;
