// Test ebook API endpoints
const testEbookAPI = async () => {
  const API_BASE = 'https://carrier-1-9qft.onrender.com/api/ebooks';
  
  try {
    console.log('🔍 Testing ebook API endpoints...');
    
    // Test 1: Get all classes
    console.log('\n1. Testing GET /classes');
    const classesResponse = await fetch(`${API_BASE}/classes`);
    console.log(`Status: ${classesResponse.status}`);
    const classesData = await classesResponse.json();
    console.log('Classes response:', classesData);
    
    // Test 2: Get all ebooks
    console.log('\n2. Testing GET /');
    const ebooksResponse = await fetch(`${API_BASE}/`);
    console.log(`Status: ${ebooksResponse.status}`);
    const ebooksData = await ebooksResponse.json();
    console.log('Ebooks response:', ebooksData);
    
    // Test 3: Try to download the existing PDF
    if (ebooksData.success && ebooksData.data && ebooksData.data.length > 0) {
      const firstEbook = ebooksData.data[0];
      console.log('\n3. Testing GET /download/:id');
      console.log(`Attempting to download: ${firstEbook.chapterName} (ID: ${firstEbook._id})`);
      
      const downloadResponse = await fetch(`${API_BASE}/download/${firstEbook._id}`);
      console.log(`Download status: ${downloadResponse.status}`);
      
      if (downloadResponse.ok) {
        const blob = await downloadResponse.blob();
        console.log(`Download successful! Blob size: ${blob.size} bytes`);
        console.log(`Content type: ${blob.type}`);
      } else {
        const errorText = await downloadResponse.text();
        console.log(`Download failed: ${errorText}`);
      }
    }
    
    console.log('\n✅ All tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
testEbookAPI();