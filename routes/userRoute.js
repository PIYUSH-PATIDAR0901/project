// routes/user.routes.js
const express = require('express');
const router = express.Router();
const {createUser, getUserById, getUsers, updateUser, deleteUser} = require('../controllers/userController');
// const { authenticate, authorize } = require('../middleware/authMiddleware');

router.post('/users', createUser);
router.get('/users/:id', getUserById);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

module.exports = router;