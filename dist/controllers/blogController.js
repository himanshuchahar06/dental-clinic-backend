"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBlog = exports.createBlog = exports.getBlogBySlug = exports.getBlogs = void 0;
const db_1 = __importDefault(require("../config/db"));
const getBlogs = async (req, res) => {
    try {
        const blogs = await db_1.default.blogPost.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ blogs });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve blog posts', error: error.message });
    }
};
exports.getBlogs = getBlogs;
const getBlogBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const blog = await db_1.default.blogPost.findUnique({ where: { slug } });
        if (!blog) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        res.status(200).json({ blog });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to retrieve blog post', error: error.message });
    }
};
exports.getBlogBySlug = getBlogBySlug;
const createBlog = async (req, res) => {
    try {
        const { title, slug, content, summary, image, category, author } = req.body;
        const existing = await db_1.default.blogPost.findUnique({ where: { slug } });
        if (existing) {
            res.status(400).json({ message: 'Blog post with this slug already exists' });
            return;
        }
        const blog = await db_1.default.blogPost.create({
            data: {
                title,
                slug,
                content,
                summary,
                image,
                category,
                author: author || 'Dr. Alexander Mercer',
            },
        });
        res.status(201).json({ message: 'Blog post created successfully', blog });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to create blog post', error: error.message });
    }
};
exports.createBlog = createBlog;
const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.blogPost.delete({ where: { id } });
        res.status(200).json({ message: 'Blog post deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Failed to delete blog post', error: error.message });
    }
};
exports.deleteBlog = deleteBlog;
