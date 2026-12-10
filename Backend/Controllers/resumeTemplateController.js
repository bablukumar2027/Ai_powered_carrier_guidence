import ResumeTemplate from '../Models/ResumeTemplate.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/resume-templates/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'), false);
    }
  }
});

// Upload new resume template
const uploadResumeTemplate = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;
    const uploadedBy = req.user?.id || req.government?.id;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Parse tags if provided as string
    let parsedTags = [];
    if (tags) {
      if (typeof tags === 'string') {
        parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      } else if (Array.isArray(tags)) {
        parsedTags = tags.map(tag => tag.trim()).filter(tag => tag);
      }
    }

    const resumeTemplate = new ResumeTemplate({
      title,
      description,
      category,
      fileName: req.file.filename,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadedBy,
      tags: parsedTags
    });

    await resumeTemplate.save();

    res.status(201).json({
      success: true,
      message: 'Resume template uploaded successfully',
      data: resumeTemplate
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading resume template',
      error: error.message
    });
  }
};

// Get all resume templates for government
const getAllResumeTemplates = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;
    const uploadedBy = req.user?.id || req.government?.id;

    // Build filter
    const filter = { uploadedBy };
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const templates = await ResumeTemplate.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await ResumeTemplate.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: templates,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resume templates',
      error: error.message
    });
  }
};

// Get active resume templates for students
const getActiveResumeTemplates = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;

    // Build filter for active templates
    const filter = { isActive: true };
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const templates = await ResumeTemplate.find(filter)
      .sort({ downloads: -1, rating: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('title description category downloads rating ratingCount tags originalFileName')
      .lean();

    const total = await ResumeTemplate.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: templates,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get active templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resume templates',
      error: error.message
    });
  }
};

// Download resume template
const downloadResumeTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    const template = await ResumeTemplate.findById(id);
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (!template.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Template is not active'
      });
    }

    // Check if file exists
    if (!fs.existsSync(template.filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Template file not found'
      });
    }

    // Increment download count
    await ResumeTemplate.findByIdAndUpdate(id, { $inc: { downloads: 1 } });

    // Set headers for download
    res.setHeader('Content-Type', template.fileType);
    res.setHeader('Content-Disposition', `attachment; filename="${template.originalFileName}"`);
    res.setHeader('Content-Length', template.fileSize);

    // Send file
    const fileStream = fs.createReadStream(template.filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading template',
      error: error.message
    });
  }
};

// Update resume template
const updateResumeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, tags, isActive } = req.body;
    const uploadedBy = req.user?.id || req.government?.id;

    const template = await ResumeTemplate.findOne({ _id: id, uploadedBy });
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found or unauthorized'
      });
    }

    // Update fields
    if (title) template.title = title;
    if (description) template.description = description;
    if (category) template.category = category;
    if (typeof isActive === 'boolean') template.isActive = isActive;
    if (tags) {
      let parsedTags = [];
      if (typeof tags === 'string') {
        parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      } else if (Array.isArray(tags)) {
        parsedTags = tags.map(tag => tag.trim()).filter(tag => tag);
      }
      template.tags = parsedTags;
    }

    await template.save();

    res.status(200).json({
      success: true,
      message: 'Template updated successfully',
      data: template
    });

  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating template',
      error: error.message
    });
  }
};

// Delete resume template
const deleteResumeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const uploadedBy = req.user?.id || req.government?.id;

    const template = await ResumeTemplate.findOne({ _id: id, uploadedBy });
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found or unauthorized'
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(template.filePath)) {
      fs.unlinkSync(template.filePath);
    }

    // Delete from database
    await ResumeTemplate.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Template deleted successfully'
    });

  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting template',
      error: error.message
    });
  }
};

// Rate resume template
const rateResumeTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const template = await ResumeTemplate.findById(id);
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    // Update rating (simple average - in production, you'd track individual ratings)
    const newRatingCount = template.ratingCount + 1;
    const newRating = ((template.rating * template.ratingCount) + rating) / newRatingCount;

    await ResumeTemplate.findByIdAndUpdate(id, {
      rating: newRating,
      ratingCount: newRatingCount
    });

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully',
      data: {
        rating: newRating,
        ratingCount: newRatingCount
      }
    });

  } catch (error) {
    console.error('Rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting rating',
      error: error.message
    });
  }
};

export {
  upload,
  uploadResumeTemplate,
  getAllResumeTemplates,
  getActiveResumeTemplates,
  downloadResumeTemplate,
  updateResumeTemplate,
  deleteResumeTemplate,
  rateResumeTemplate
};