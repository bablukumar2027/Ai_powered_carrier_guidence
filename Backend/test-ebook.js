// Test ebook functionality
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api/ebooks';

async function testEbookAPI() {
  try {
    console.log('Testing ebook API endpoints...');
    
    // Test 1: Get all classes
    console.log('\n1. Testing GET /classes');
    const classesResponse = await fetch(`${API_BASE}/classes`);
    const classesData = await classesResponse.json();
    console.log('Classes response:', classesData);
    
    // Test 2: Get all ebooks
    console.log('\n2. Testing GET /');
    const ebooksResponse = await fetch(`${API_BASE}/`);
    const ebooksData = await ebooksResponse.json();
    console.log('Ebooks response:', ebooksData);
    
    console.log('\n✅ All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testEbookAPI();