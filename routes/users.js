const express = require('express');
let router = express.Router();
let User = require('../schemas/users');

// ============================================================
// GET all users (not deleted), có thể query theo username
// GET /api/v1/users?username=abc
// ============================================================
router.get('/', async (req, res) => {
  try {
    let filter = { isDeleted: false };

    // Query theo username (tìm kiếm includes, không phân biệt hoa thường)
    if (req.query.username) {
      filter.username = { $regex: req.query.username, $options: 'i' };
    }

    let users = await User.find(filter).populate('role');
    res.send(users);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ============================================================
// GET user by ID
// GET /api/v1/users/:id
// ============================================================
router.get('/:id', async (req, res) => {
  try {
    let user = await User.findOne({
      _id: req.params.id,
      isDeleted: false
    }).populate('role');

    if (!user) {
      return res.status(404).send({ message: "Không tìm thấy user với ID này" });
    }
    res.send(user);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ============================================================
// POST create new user
// POST /api/v1/users
// ============================================================
router.post('/', async (req, res) => {
  try {
    let newUser = new User({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });
    await newUser.save();
    res.status(201).send(newUser);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

// ============================================================
// PUT update user by ID
// PUT /api/v1/users/:id
// ============================================================
router.put('/:id', async (req, res) => {
  try {
    let updatedUser = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true }
    ).populate('role');

    if (!updatedUser) {
      return res.status(404).send({ message: "Không tìm thấy user với ID này" });
    }
    res.send(updatedUser);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

// ============================================================
// DELETE soft-delete user by ID
// DELETE /api/v1/users/:id
// ============================================================
router.delete('/:id', async (req, res) => {
  try {
    let user = await User.findOne({ _id: req.params.id, isDeleted: false });
    if (!user) {
      return res.status(404).send({ message: "Không tìm thấy user với ID này" });
    }
    user.isDeleted = true;
    await user.save();
    res.send({ message: "Xoá mềm thành công", user });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ============================================================
// POST /enable — Kích hoạt tài khoản (status = true)
// Body: { email, username }
// ============================================================
router.post('/enable', async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).send({ message: "Vui lòng cung cấp email và username" });
    }

    let user = await User.findOne({ email, username, isDeleted: false });
    if (!user) {
      return res.status(404).send({ message: "Không tìm thấy user với thông tin đã cung cấp" });
    }

    if (user.status === true) {
      return res.status(200).send({ message: "Tài khoản đã được kích hoạt trước đó", user });
    }

    user.status = true;
    await user.save();
    res.send({ message: "Kích hoạt tài khoản thành công", user });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ============================================================
// POST /disable — Vô hiệu hoá tài khoản (status = false)
// Body: { email, username }
// ============================================================
router.post('/disable', async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).send({ message: "Vui lòng cung cấp email và username" });
    }

    let user = await User.findOne({ email, username, isDeleted: false });
    if (!user) {
      return res.status(404).send({ message: "Không tìm thấy user với thông tin đã cung cấp" });
    }

    if (user.status === false) {
      return res.status(200).send({ message: "Tài khoản đã bị vô hiệu trước đó", user });
    }

    user.status = false;
    await user.save();
    res.send({ message: "Vô hiệu hoá tài khoản thành công", user });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;
