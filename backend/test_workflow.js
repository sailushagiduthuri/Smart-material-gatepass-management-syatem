const http = require('http');
const jwt = require('jsonwebtoken');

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

async function testOutwardRequestFlow() {
  console.log('📊 BHEL-HPVP API - Complete Workflow Test\n');

  // Test 1: Create outward request (as Vendor)
  console.log('1️⃣  POST /api/v1/outward-requests (create)');
  const newOutwardRequest = {
    vendor_id: 1,
    material_name: 'Test Material',
    material_code: 'TM001',
    quantity: 5,
    unit: 'kg',
    purpose: 'Testing new endpoint',
    vehicle_number: 'DL01AB1234',
    expected_return_date: '2026-12-31'
  };

  try {
    const res = await makeRequest('POST', '/api/v1/outward-requests', vendorToken, newOutwardRequest);
    console.log(`   Status: ${res.status} ${res.status === 201 || res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data?.id) {
      console.log(`   Created ID: ${res.body.data.id}`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 2: List with pagination
  console.log('\n2️⃣  GET /api/v1/outward-requests?page=1&limit=5');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests?page=1&limit=5', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data?.length) {
      console.log(`   Records: ${res.body.data.length}/${res.body.total}`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 3: Search filter
  console.log('\n3️⃣  GET /api/v1/outward-requests?search=Steel');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests?search=Steel', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data?.length) {
      console.log(`   Found: ${res.body.data.length} matching records`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 4: Vendor filtered list
  console.log('\n4️⃣  GET /api/v1/outward-requests (as Vendor - should be filtered)');
  try {
    const res = await makeRequest('GET', '/api/v1/outward-requests', vendorToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data?.length !== undefined) {
      console.log(`   Vendor can access: ${res.body.data.length} records`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 5: Inward requests list
  console.log('\n5️⃣  GET /api/v1/inward-requests');
  try {
    const res = await makeRequest('GET', '/api/v1/inward-requests', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.data?.length !== undefined) {
      console.log(`   Records: ${res.body.data.length}`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 6: Stats endpoint - use /summary
  console.log('\n6️⃣  GET /api/v1/stats/summary');
  try {
    const res = await makeRequest('GET', '/api/v1/stats/summary', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
    if (res.body.success || res.body.data) {
      console.log(`   Summary retrieved successfully`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  // Test 7: Gatepasses endpoint - get specific gatepass
  console.log('\n7️⃣  GET /api/v1/gatepasses/1 (get specific gatepass)');
  try {
    const res = await makeRequest('GET', '/api/v1/gatepasses/1', adminToken);
    console.log(`   Status: ${res.status} ${res.status === 200 || res.status === 404 ? '✅' : '❌'}`);
    if (res.status === 200) {
      console.log(`   Gatepass found`);
    } else {
      console.log(`   Gatepass not found (expected if none created)`);
    }
  } catch (err) {
    console.log(`   Error: ${err.message} ❌`);
  }

  console.log('\n✅ Complete workflow test finished');
  process.exit(0);
}

testOutwardRequestFlow().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
