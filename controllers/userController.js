const User = require("../models/userSchema");
const bcrypt = require("bcryptjs");

const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    
        if (!name || name.length < 3) {
            return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid name' });
        }

        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).json({ error: 'EMAIL_EXISTS', message: 'Email already used' });
        }


    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.log("error", error);
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      deletedAt: null,
    });

    if (!user) {
      return res.status(404).json({
        error: "USER_NOT_FOUND",
        message: "User not found",
      });
    }

    const userObj = user.toObject(); // convert mongoose doc → plain object
    delete userObj.password; // remove password

    res.json(userObj);
  } catch (error) {
    res.status(500).json({
      error: "SERVER_ERROR",
      message: error.message,
    });
  }
};

const getUsers = async (req, res) => {
    const { page = 1, limit = 10, role, isActive } = req.query;

    const filter = { deletedAt: null };
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive;

    const users = await User.find(filter)
        .select('-password')
        .skip((page - 1) * limit)
        .limit(Number(limit));

    res.json(users);
};

const updateUser = async (req, res) => {
    const userId = req.params.id;

    if (req.user.role === 'USER' && req.user.id !== userId) {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'Not allowed' });
    }

    const updateData = { ...req.body };

    if (updateData.password) {
        updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    if (updateData.email) {
        const exists = await User.findOne({ email: updateData.email });
        if (exists && exists._id.toString() !== userId) {
            return res.status(400).json({ error: 'EMAIL_EXISTS', message: 'Email already used' });
        }
    }

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');

    res.json(user);
};

const deleteUser = async (req, res) => {
    await User.findByIdAndUpdate(req.params.id, {
        deletedAt: new Date()
    });

    res.json({ message: 'User soft deleted' });
};

module.exports = {
  createUser,
  getUserById,
  getUsers,
  updateUser,
  deleteUser,
};