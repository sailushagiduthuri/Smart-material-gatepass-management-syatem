const http = require('http');
const jwt = require('jsonwebtoken');

const tokenAdmin = jwt.sign(
  { id: 1, username: 'admin', email: 'admin@test.com', role: 'Admin', role_name: 'Admin', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

const tokenVendor = jwt.sign(
  { id: 2, username: 'vendor1', email: 'vendor1@test.com', role: 'Vendor', role_name: 'Vendor', vendorId: 1 },
  'mysecretkey',
  { expiresIn: '1h' }
);

const tokenSecurity = jwt.sign(
  { id: 3, username: 'security1', email: 'security1@test.com', role: 'Security', role_name: 'Security', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

const tokenOS = jwt.sign(
  { id: 4, username: 'osexec1', email: 'osexec1@test.com', role: 'OS Executive', role_name: 'OS Executive', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

const tokenSection = jwt.sign(
  { id: 5, username: 'sectionhead1', email: 'sectionhead1@test.com', role: 'Section Head', role_name: 'Section Head', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

function makeRequest(token, path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5050,
      path: path,
      method: 'GET',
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
    req.end();
  });
}

async function runTests() {
  console.log('🧪 TESTING ROLE-BASED DASHBOARD API ENDPOINTS...\n');

  const tests = [
    { name: 'Admin Dashboard', token: tokenAdmin, path: '/api/v1/dashboard/admin' },
    { name: 'Vendor Dashboard', token: tokenVendor, path: '/api/v1/dashboard/vendor' },
    { name: 'Security Dashboard', token: tokenSecurity, path: '/api/v1/dashboard/security' },
    { name: 'OS Executive Dashboard', token: tokenOS, path: '/api/v1/dashboard/os-executive' },
    { name: 'Section Head Dashboard', token: tokenSection, path: '/api/v1/dashboard/section-head' },
  ];

  for (const test of tests) {
    try {
      const res = await makeRequest(test.token, test.path);
      console.log(`📌 ${test.name}`);
      console.log(`   GET ${test.path} -> Status: ${res.status}`);
      console.log(`   Response Body:`, JSON.stringify(res.body, null, 2));
      console.log('----------------------------------------------------');
    } catch (e) {
      console.error(`🔴 Error testing ${test.name}:`, e.message);
    }
  }

  process.exit(0);
}

runTests();
