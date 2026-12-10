// Simple test to check ebook controller syntax and logic
import fs from 'fs';
import path from 'path';

// Test the path resolution logic that's used in the controller
const testPathResolution = () => {
  console.log('🔍 Testing path resolution logic...');
  
  // Test case 1: Normal path
  const testPdfUrl1 = 'uploads/class-10/science/test.pdf';
  const resolvedPath1 = path.join(process.cwd(), testPdfUrl1.replace(/\//g, path.sep));
  console.log(`Test 1 - Input: ${testPdfUrl1}`);
  console.log(`Test 1 - Resolved: ${resolvedPath1}`);
  console.log(`Test 1 - Exists: ${fs.existsSync(resolvedPath1) ? '✅' : '❌'}`);
  
  // Test case 2: The actual file that exists
  const testPdfUrl2 = 'uploads/class10-science-ch3.pdf.pdf';
  const resolvedPath2 = path.join(process.cwd(), testPdfUrl2.replace(/\//g, path.sep));
  console.log(`\nTest 2 - Input: ${testPdfUrl2}`);
  console.log(`Test 2 - Resolved: ${resolvedPath2}`);
  console.log(`Test 2 - Exists: ${fs.existsSync(resolvedPath2) ? '✅' : '❌'}`);
  
  // Test case 3: Check uploads directory
  const uploadsDir = path.join(process.cwd(), 'uploads');
  console.log(`\nUploads directory: ${uploadsDir}`);
  console.log(`Uploads exists: ${fs.existsSync(uploadsDir) ? '✅' : '❌'}`);
  
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir);
    console.log(`Files in uploads: ${files.join(', ')}`);
  }
};

// Test the file creation logic
const testFileCreation = () => {
  console.log('\n🔍 Testing file creation logic...');
  
  const testClassName = 'class-10';
  const testSubjectName = 'science';
  const testFileName = 'test-file.pdf';
  
  const uploadPath = path.join('uploads', testClassName, testSubjectName);
  console.log(`Upload path: ${uploadPath}`);
  
  const fullPath = path.join(process.cwd(), uploadPath);
  console.log(`Full path: ${fullPath}`);
  console.log(`Full path exists: ${fs.existsSync(fullPath) ? '✅' : '❌'}`);
};

testPathResolution();
testFileCreation();