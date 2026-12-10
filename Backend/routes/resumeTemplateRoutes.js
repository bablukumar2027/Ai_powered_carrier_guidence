import express from 'express';
import path from 'path';
import fs from 'fs';
import {
  uploadResumeTemplate,
  getAllResumeTemplates,
  getActiveResumeTemplates,
  downloadResumeTemplate,
  updateResumeTemplate,
  deleteResumeTemplate,
  rateResumeTemplate,
  upload
} from '../Controllers/resumeTemplateController.js';
import { protectGov } from '../middleware/GovNgoAuth.js';

const router = express.Router();

// Public routes for students
router.get('/active', getActiveResumeTemplates);
router.get('/download/:id', downloadResumeTemplate);
router.post('/rate/:id', rateResumeTemplate);

// Government protected routes
router.post('/upload', 
  protectGov, 
  upload.single('resumeTemplate'), 
  uploadResumeTemplate
);
router.get('/all', protectGov, getAllResumeTemplates);
router.put('/update/:id', protectGov, updateResumeTemplate);
router.delete('/delete/:id', protectGov, deleteResumeTemplate);

// Legacy routes for backward compatibility
router.get('/download/:templateType', (req, res) => {
  try {
    const { templateType } = req.params;
    
    // Map template types to actual files
    const templateFiles = {
      'professional-template': 'sample-resume-format.txt',
      'technical-template': 'sample-resume-format.txt',
      'fresher-template': 'sample-resume-format.html'
    };

    const fileName = templateFiles[templateType];
    if (!fileName) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    const filePath = path.join(process.cwd(), fileName);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Template file not found'
      });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    
    // Send file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Error downloading template:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading template'
    });
  }
});

// Preview template in browser
router.get('/preview/:templateType', (req, res) => {
  try {
    const { templateType } = req.params;
    
    const templateFiles = {
      'professional-template': 'sample-resume-format.txt',
      'technical-template': 'sample-resume-format.txt',
      'fresher-template': 'sample-resume-format.html'
    };

    const fileName = templateFiles[templateType];
    if (!fileName) {
      return res.status(404).send('Template not found');
    }

    const filePath = path.join(process.cwd(), fileName);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Template file not found');
    }

    // For HTML files, serve as HTML; for text files, serve as plain text with formatting
    if (fileName.endsWith('.html')) {
      res.sendFile(filePath);
    } else {
      const content = fs.readFileSync(filePath, 'utf8');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(`<pre style="font-family: monospace; white-space: pre-wrap; padding: 20px; line-height: 1.6;">${content}</pre>`);
    }

  } catch (error) {
    console.error('Error previewing template:', error);
    res.status(500).send('Error previewing template');
  }
});

export default router;