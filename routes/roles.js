const express = require('express');
let router = express.Router();
let Role = require('../schemas/roles');
let User = require('../schemas/users');

// GET all roles (not deleted)
router.get('/', async (req, res) => {
    try {
        let roles = await Role.find({ isDeleted: false });
        res.send(roles);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET role by ID
router.get('/:id', async (req, res) => {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Không tìm thấy role với ID này" });
        }
        res.send(role);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// POST create new role
router.post('/', async (req, res) => {
    try {
        let newRole = new Role({
            name: req.body.name,
            description: req.body.description
        });
        await newRole.save();
        res.status(201).send(newRole);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// PUT update role by ID
router.put('/:id', async (req, res) => {
    try {
        let updatedRole = await Role.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            req.body,
            { new: true }
        );
        if (!updatedRole) {
            return res.status(404).send({ message: "Không tìm thấy role với ID này" });
        }
        res.send(updatedRole);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// DELETE soft-delete role by ID
router.delete('/:id', async (req, res) => {
    try {
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Không tìm thấy role với ID này" });
        }
        role.isDeleted = true;
        await role.save();
        res.send({ message: "Xoá mềm thành công", role });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// GET /roles/:id/users — Lấy tất cả user có role là :id
router.get('/:id/users', async (req, res) => {
    try {
        // Kiểm tra role có tồn tại không
        let role = await Role.findOne({ _id: req.params.id, isDeleted: false });
        if (!role) {
            return res.status(404).send({ message: "Không tìm thấy role với ID này" });
        }

        let users = await User.find({
            role: req.params.id,
            isDeleted: false
        }).populate('role');

        res.send(users);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
