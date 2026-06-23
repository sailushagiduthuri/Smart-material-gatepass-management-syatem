const http = require('http');
const jwt = require('jsonwebtoken');

// Generate test JWT for User 1 (Admin)
const token = jwt.sign(
  { id: 1, username: 'admin', email: 'admin@bhelhpvp.com', role: 'Admin', vendorId: null },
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
  console.log('🧪 VERIFYING PROFILE & SETTINGS MODULES ENDPOINTS...\n');

  // Test 1: Profile GET
  console.log('1. PROFILE - GET PROFILE');
  try {
    const res = await makeRequest('GET', '/api/v1/profile');
    console.log(`   GET /profile -> Status: ${res.status} (Name: "${res.body?.data?.name}", Dept: "${res.body?.data?.department}")`);
  } catch (e) { console.error('GET profile failed:', e.message); }

  // Test 2: Profile PUT
  console.log('\n2. PROFILE - UPDATE PROFILE');
  try {
    const res = await makeRequest('PUT', '/api/v1/profile', {
      name: 'Admin Tester',
      email: 'admin-test@bhel.com',
      department: 'Logistics'
    });
    console.log(`   PUT /profile -> Status: ${res.status} (${res.body?.message})`);

    const verify = await makeRequest('GET', '/api/v1/profile');
    console.log(`   Verify Update -> Dept: "${verify.body?.data?.department}", Name: "${verify.body?.data?.name}"`);
  } catch (e) { console.error('PUT profile failed:', e.message); }

  // Test 3: Password Changes
  console.log('\n3. PROFILE - PASSWORD UPDATES');
  try {
    // Note: The seeded admin password hash in schema.sql is a dummy string.
    // So bcrypt.compare will return false unless we update it first or handle the error.
    // Let's test a validation check first:
    const failRes = await makeRequest('POST', '/api/v1/profile/change-password', {
      currentPassword: 'wrongpassword',
      newPassword: 'newpassword123'
    });
    console.log(`   POST /change-password (invalid current) -> Status: ${failRes.status} (${failRes.body?.message})`);
  } catch (e) { console.error('Password change failed:', e.message); }

  // Test 4: 2FA Toggles
  console.log('\n4. PROFILE - 2FA TOGGLES');
  try {
    const enableRes = await makeRequest('POST', '/api/v1/profile/enable-2fa');
    console.log(`   POST /enable-2fa -> Status: ${enableRes.status} (${enableRes.body?.message})`);

    const disableRes = await makeRequest('POST', '/api/v1/profile/disable-2fa');
    console.log(`   POST /disable-2fa -> Status: ${disableRes.status} (${disableRes.body?.message})`);
  } catch (e) { console.error('2FA toggles failed:', e.message); }

  // Test 5: Settings general GET/PUT
  console.log('\n5. SETTINGS - GENERAL PREFERENCES');
  try {
    const getRes = await makeRequest('GET', '/api/v1/settings');
    console.log(`   GET /settings -> Status: ${getRes.status} (Start Page: "${getRes.body?.data?.start_page}", Auto Refresh: ${getRes.body?.data?.auto_refresh})`);

    const putRes = await makeRequest('PUT', '/api/v1/settings', {
      start_page: 'gatepasses',
      notification_preference: 'important',
      auto_refresh: false
    });
    console.log(`   PUT /settings -> Status: ${putRes.status} (${putRes.body?.message})`);

    const verify = await makeRequest('GET', '/api/v1/settings');
    console.log(`   Verify Update -> Start Page: "${verify.body?.data?.start_page}", Auto Refresh: ${verify.body?.data?.auto_refresh}`);
  } catch (e) { console.error('General settings test failed:', e.message); }

  // Test 6: Settings Notifications GET/PUT
  console.log('\n6. SETTINGS - NOTIFICATION PREFERENCES');
  try {
    const getRes = await makeRequest('GET', '/api/v1/settings/notifications');
    console.log(`   GET /settings/notifications -> Status: ${getRes.status} (Pref: "${getRes.body?.data?.notification_preference}")`);

    const putRes = await makeRequest('PUT', '/api/v1/settings/notifications', {
      notification_preference: 'gatepass'
    });
    console.log(`   PUT /settings/notifications -> Status: ${putRes.status} (${putRes.body?.message})`);

    const verify = await makeRequest('GET', '/api/v1/settings/notifications');
    console.log(`   Verify Update -> Pref: "${verify.body?.data?.notification_preference}"`);
  } catch (e) { console.error('Notification preferences test failed:', e.message); }

  // Test 7: Settings Dashboard GET/PUT
  console.log('\n7. SETTINGS - DASHBOARD PREFERENCES');
  try {
    const getRes = await makeRequest('GET', '/api/v1/settings/dashboard');
    console.log(`   GET /settings/dashboard -> Status: ${getRes.status} (Start: "${getRes.body?.data?.start_page}", Refresh: ${getRes.body?.data?.auto_refresh})`);

    const putRes = await makeRequest('PUT', '/api/v1/settings/dashboard', {
      start_page: 'dashboard',
      auto_refresh: true
    });
    console.log(`   PUT /settings/dashboard -> Status: ${putRes.status} (${putRes.body?.message})`);

    const verify = await makeRequest('GET', '/api/v1/settings/dashboard');
    console.log(`   Verify Update -> Start: "${verify.body?.data?.start_page}", Refresh: ${verify.body?.data?.auto_refresh}`);
  } catch (e) { console.error('Dashboard preferences test failed:', e.message); }

  // Test 8: Logout
  console.log('\n8. AUTH - LOGOUT');
  try {
    const logoutRes = await makeRequest('POST', '/api/v1/auth/logout');
    console.log(`   POST /auth/logout -> Status: ${logoutRes.status} (${logoutRes.body?.message})`);
  } catch (e) { console.error('Logout test failed:', e.message); }

  console.log('\n🏁 Verification completed.');
  process.exit(0);
}

runTests();
