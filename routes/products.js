const express = require('express')
let router = express.Router()
let slugify = require('slugify')
let productSchema = require('../schemas/products')

// GET all products (not deleted)
router.get('/', async (req, res) => {
    try {
        let products = await productSchema.find({ isDeleted: false }).populate('category');
        res.send(products);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
})

// GET product by ID
router.get('/:id', async (req, res) => {
    try {
        let product = await productSchema.findOne({
            _id: req.params.id,
            isDeleted: false
        }).populate('category');
        if (!product) {
            return res.status(404).send({ message: "ID NOT FOUND" });
        }
        res.send(product);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
})

// POST create new product
router.post('/', async (req, res) => {
    try {
        let newProduct = new productSchema({
            title: req.body.title,
            slug: slugify(req.body.title, {
                replacement: '-',
                lower: true,
                remove: undefined,
            }),
            price: req.body.price,
            description: req.body.description,
            images: req.body.images,
            category: req.body.category  // ObjectId of category
        });
        await newProduct.save();
        res.status(201).send(newProduct);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
})

// PUT update product by ID
router.put('/:id', async (req, res) => {
    try {
        // Nếu có title mới thì tự động cập nhật slug
        if (req.body.title) {
            req.body.slug = slugify(req.body.title, {
                replacement: '-',
                lower: true,
                remove: undefined,
            });
        }
        let updatedProduct = await productSchema.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            req.body,
            { new: true }
        );
        if (!updatedProduct) {
            return res.status(404).send({ message: "ID NOT FOUND" });
        }
        res.send(updatedProduct);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
})

// DELETE soft-delete product by ID
router.delete('/:id', async (req, res) => {
    try {
        let product = await productSchema.findOne({
            _id: req.params.id,
            isDeleted: false
        });
        if (!product) {
            return res.status(404).send({ message: "ID NOT FOUND" });
        }
        product.isDeleted = true;
        await product.save();
        res.send(product);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
})

module.exports = router;