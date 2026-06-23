const http = require('http');
const jwt = require('jsonwebtoken');

// Create a token for a Vendor user (user_id=2, vendor_id=1)
const vendorToken = jwt.sign(
  {
    id: 2,
    username: 'vendor_user',
    email: 'vendor@test.com',
    role: 'Vendor',
    vendorId: 1
  },
  'mysecretkey',
  { expiresIn: '1h' }
);

console.log('Testing GET /api/v1/outward-requests/1');
console.log('Token payload:', {
  id: 2,
  username: 'vendor_user',
  email: 'vendor@test.com',
  role: 'Vendor',
  vendorId: 1
});
console.log(''); 

const options = {
  hostname: 'localhost',
  port: 5050,
  path: '/api/v1/outward-requests/1',
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${vendorToken}`,
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Response Status:', res.statusCode);
    console.log('Response Body:', JSON.parse(data));
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
  process.exit(1);
});

req.end();
