const http = require('http');
const jwt = require('jsonwebtoken');

const token = jwt.sign(
  { id: 1, username: 'admin', email: 'admin@test.com', role: 'Admin', vendorId: null },
  'mysecretkey',
  { expiresIn: '1h' }
);

function makeRequest(method, path, body = null) {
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
  console.log('🧪 VERIFYING NEW MODULES ENDPOINTS...\n');

  // Test 1: Users
  console.log('1. USERS MODULE');
  try {
    const listRes = await makeRequest('GET', '/api/v1/users');
    console.log(`   GET /users -> Status: ${listRes.status} (${listRes.body.success ? 'OK' : 'FAIL'})`);
    
    const uniqueSuffix = Date.now().toString().slice(-6);
    const createRes = await makeRequest('POST', '/api/v1/users', {
      username: `security.user.test.${uniqueSuffix}`,
      email: `securitytest.${uniqueSuffix}@bhel.com`,
      password: 'Security123',
      role_id: 5
    });
    console.log(`   POST /users -> Status: ${createRes.status} (${createRes.body.success ? 'OK' : 'FAIL'})`);
  } catch (e) { console.error('Users module test failed:', e.message); }

  // Test 2: Roles
  console.log('\n2. ROLES MODULE');
  let testRoleId = null;
  try {
    const createRes = await makeRequest('POST', '/api/v1/roles', {
      name: 'Security Officer Test',
      description: 'Can verify gatepasses'
    });
    testRoleId = createRes.body?.data?.id;
    console.log(`   POST /roles -> Status: ${createRes.status} (Created ID: ${testRoleId})`);

    const listRes = await makeRequest('GET', '/api/v1/roles');
    console.log(`   GET /roles -> Status: ${listRes.status} (Count: ${listRes.body.length})`);

    if (testRoleId) {
      const putRes = await makeRequest('PUT', `/api/v1/roles/${testRoleId}`, {
        name: 'Senior Security Officer Test'
      });
      console.log(`   PUT /roles/:id -> Status: ${putRes.status}`);

      const delRes = await makeRequest('DELETE', `/api/v1/roles/${testRoleId}`);
      console.log(`   DELETE /roles/:id -> Status: ${delRes.status}`);
    }
  } catch (e) { console.error('Roles module test failed:', e.message); }

  // Test 3: Permissions
  console.log('\n3. PERMISSIONS MODULE');
  let testPermId = null;
  try {
    const createRes = await makeRequest('POST', '/api/v1/permissions', {
      permission_name: 'approve_outward_test',
      description: 'Approve outward requests'
    });
    testPermId = createRes.body?.data?.id;
    console.log(`   POST /permissions -> Status: ${createRes.status} (Created ID: ${testPermId})`);

    const listRes = await makeRequest('GET', '/api/v1/permissions');
    console.log(`   GET /permissions -> Status: ${listRes.status} (Count: ${listRes.body.length})`);

    if (testPermId) {
      const putRes = await makeRequest('PUT', `/api/v1/permissions/${testPermId}`, {
        permission_name: 'approve_inward_test'
      });
      console.log(`   PUT /permissions/:id -> Status: ${putRes.status}`);

      const delRes = await makeRequest('DELETE', `/api/v1/permissions/${testPermId}`);
      console.log(`   DELETE /permissions/:id -> Status: ${delRes.status}`);
    }
  } catch (e) { console.error('Permissions module test failed:', e.message); }

  // Test 4: Role Permissions
  console.log('\n4. ROLE PERMISSIONS MODULE');
  try {
    const listRes = await makeRequest('GET', '/api/v1/role-permissions');
    console.log(`   GET /role-permissions -> Status: ${listRes.status} (Count: ${listRes.body.length})`);
  } catch (e) { console.error('Role permissions module test failed:', e.message); }

  // Test 5: Notifications
  console.log('\n5. NOTIFICATIONS MODULE');
  let testNotifId = null;
  try {
    const createRes = await makeRequest('POST', '/api/v1/notifications', {
      user_id: 1,
      title: 'New Gatepass Test',
      message: 'Gatepass generated successfully'
    });
    testNotifId = createRes.body?.data?.id;
    console.log(`   POST /notifications -> Status: ${createRes.status} (Created ID: ${testNotifId})`);

    const listRes = await makeRequest('GET', '/api/v1/notifications');
    console.log(`   GET /notifications -> Status: ${listRes.status} (Count: ${listRes.body.length})`);

    if (testNotifId) {
      const putRes = await makeRequest('PUT', `/api/v1/notifications/${testNotifId}/read`);
      console.log(`   PUT /notifications/:id/read -> Status: ${putRes.status}`);

      const delRes = await makeRequest('DELETE', `/api/v1/notifications/${testNotifId}`);
      console.log(`   DELETE /notifications/:id -> Status: ${delRes.status}`);
    }
  } catch (e) { console.error('Notifications module test failed:', e.message); }

  // Test 6: Attachments
  console.log('\n6. ATTACHMENTS MODULE');
  try {
    const listRes = await makeRequest('GET', '/api/v1/attachments');
    console.log(`   GET /attachments -> Status: ${listRes.status} (Count: ${listRes.body.length})`);
  } catch (e) { console.error('Attachments module test failed:', e.message); }

  console.log('\n🏁 Verification completed.');
  process.exit(0);
}

runTests();
