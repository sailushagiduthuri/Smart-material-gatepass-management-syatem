const http = require('http');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'mysecretkey';

const tokenVendor = jwt.sign(
  { id: 6, username: 'vendor1', email: 'vendor1@example.com', role: 'Vendor', role_name: 'Vendor', vendorId: 1 },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const tokenOS = jwt.sign(
  { id: 12, username: 'osexec1', email: 'os1@bhel.com', role: 'OS Executive', role_name: 'OS Executive', vendorId: null },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const tokenSection = jwt.sign(
  { id: 13, username: 'sectionhead1', email: 'section1@bhel.com', role: 'Section Head', role_name: 'Section Head', vendorId: null },
  JWT_SECRET,
  { expiresIn: '1h' }
);

function makeRequest(token, method, path, body = null) {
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
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function run() {
  try {
    // 1. Create Outward Request
    const createRes = await makeRequest(tokenVendor, 'POST', '/api/v1/outward-requests', {
      vendor_id: 1,
      material_name: 'Steel Plates (Grade A)',
      material_code: 'BHEL-STEEL-001',
      quantity: 25,
      unit: 'Tons',
      purpose: 'Fabrication',
      vehicle_number: 'AP-39-TX-1111',
      expected_return_date: '2026-07-20'
    });
    const requestId = createRes.body?.data?.id;
    if (!requestId) throw new Error('Create failed');

    // 2. Recommend
    await makeRequest(tokenOS, 'POST', `/api/v1/outward-requests/${requestId}/recommend`, {
      comment: 'Recommended.'
    });

    // 3. Approve
    await makeRequest(tokenSection, 'POST', `/api/v1/outward-requests/${requestId}/approve`, {
      comment: 'Approved.'
    });

    // 4. Generate Gatepass
    const gpRes = await makeRequest(tokenSection, 'POST', `/api/v1/gatepasses/outward/${requestId}/generate`);
    const gatepassNumber = gpRes.body?.data?.gatepass_number;
    console.log(`Generated Pending Gatepass: "${gatepassNumber}"`);

  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
}

run();
