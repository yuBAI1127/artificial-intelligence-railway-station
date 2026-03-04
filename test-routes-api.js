import fetch from 'node-fetch';

(async () => {
  try {
    console.log('Testing /api/routes...');
    const response = await fetch('http://localhost:3000/api/routes');
    console.log('Status:', response.status);
    const data = await response.json();
    console.log('Data:', data);
  } catch (error) {
    console.error('Error:', error);
  }
})();
