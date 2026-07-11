import { Request, Response } from 'express';
import prisma from '../config/db';

export const getBlogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const blogs = await prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ blogs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve blog posts', error: (error as Error).message });
  }
};

export const getBlogBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const blog = await prisma.blogPost.findUnique({ where: { slug } });
    if (!blog) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }
    res.status(200).json({ blog });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve blog post', error: (error as Error).message });
  }
};

export const createBlog = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, slug, content, summary, image, category, author } = req.body;

    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      res.status(400).json({ message: 'Blog post with this slug already exists' });
      return;
    }

    const blog = await prisma.blogPost.create({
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
  } catch (error) {
    res.status(500).json({ message: 'Failed to create blog post', error: (error as Error).message });
  }
};

export const deleteBlog = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.blogPost.delete({ where: { id } });
    res.status(200).json({ message: 'Blog post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete blog post', error: (error as Error).message });
  }
};
