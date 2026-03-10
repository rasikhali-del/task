const router = require('express').Router();
const { register, login, getMe, updateProfile, searchUsers, getAllUsers } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getMe);
router.put('/me', auth, updateProfile);
router.get('/users/search', auth, searchUsers);
router.get('/users', auth, getAllUsers);

module.exports = router;
