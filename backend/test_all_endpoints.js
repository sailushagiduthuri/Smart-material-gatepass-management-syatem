const http = require('http');
const jwt = require('jsonwebtoken');

const tests = [];

// Generate tokens for different roles
const adminToken = jwt.sign(
  { id: 1, username: 'admin', email: 'admin@test.com', role: 'Admin', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

const vendorToken = jwt.sign(
  { id: 2, username: 'vendor1', email: 'vendor@test.com', role: 'Vendor', vendorId: 1 },
  'mysecretkey',
  { expiresIn: '1h' }
);

function makeRequest(method, path, token, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5050,
      path: path,
      method: method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            body: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing BHEL-HPVP Backend API Endpoints\n');

  // Test 1: List outward requests
  console.log('1️⃣  GET /api/v1/outward-requests (list)');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data) {
      console.log(`   Data: ${res.body.data.length} records`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 2: Get single outward request (Admin)
  console.log('\n2️⃣  GET /api/v1/outward-requests/1 (Admin)');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests/1', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data) {
      console.log(`   Material: ${res.body.data.material_name}`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 3: Get outward request (Vendor - should succeed now)
  console.log('\n3️⃣  GET /api/v1/outward-requests/1 (Vendor)');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests/1', vendorToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data) {
      console.log(`   Material: ${res.body.data.material_name}`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 4: List vendors
  console.log('\n4️⃣  GET /api/v1/vendors');
  try {
    const res = await makeRequest('GET', '/api/v1/vendors', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data) {
      console.log(`   Count: ${res.body.data.length} vendors`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 5: List inward requests
  console.log('\n5️⃣  GET /api/v1/inward-requests');
  try {
    const res = await makeRequest('GET', '/api/v1/inward-requests', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data) {
      console.log(`   Count: ${res.body.data.length} records`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 6: Health check (correct path with api prefix)
  console.log('\n6️⃣  GET /api/v1/health');
  try {
    const res = await makeRequest('GET', '/api/v1/health', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  console.log('\n✅ Testing Complete');
  process.exit(0);
}

runTests().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
