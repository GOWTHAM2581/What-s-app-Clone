import express from 'express';
import { loginUser, getAllUsers } from '../controllers/userController.js';

const router = express.Router();

// POST /api/users/login - Login or create user
router.post('/login', loginUser);

// GET /api/users - Get all users
router.get('/', getAllUsers);

export default router;
