const http = require('http');

// Helper to make API calls
function apiCall(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request({
      hostname: 'localhost',
      port: 5050,
      path: path,
      method: method,
      headers: headers
    }, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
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

async function main() {
  try {
    console.log("🚀 Testing Automated Email Triggers Workflow...");

    // 1. Login as Vendor
    console.log("\n🔑 1. Logging in as vendor1...");
    const vendorLogin = await apiCall('POST', '/api/v1/auth/login', { username: 'vendor1', password: 'vendor123' });
    if (vendorLogin.status !== 200) {
      throw new Error(`Vendor login failed: ${JSON.stringify(vendorLogin.body)}`);
    }
    const vendorToken = vendorLogin.body.data.token;
    console.log("   Logged in successfully!");

    // 2. Create Request
    console.log("\n📦 2. Creating an Outward request as vendor1...");
    const reqPayload = {
      vendor_id: 1,
      material_name: 'Industrial Pipes',
      material_code: 'IP-9902',
      quantity: 15,
      unit: 'Nos',
      purpose: 'BHEL HPVP Internal Maintenance',
      vehicle_number: 'AP-31-XY-1002',
      expected_return_date: '2026-07-25'
    };
    const createReq = await apiCall('POST', '/api/v1/outward-requests', reqPayload, vendorToken);
    if (createReq.status !== 201) {
      throw new Error(`Request creation failed: ${JSON.stringify(createReq.body)}`);
    }
    const requestId = createReq.body.data.id;
    console.log(`   Created Outward request ID: #${requestId}`);

    // Wait 2 seconds for asynchronous email sending
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 3. Login as OS Executive
    console.log("\n🔑 3. Logging in as osexec1...");
    const execLogin = await apiCall('POST', '/api/v1/auth/login', { username: 'osexec1', password: 'admin123' });
    if (execLogin.status !== 200) {
      throw new Error(`OS Executive login failed: ${JSON.stringify(execLogin.body)}`);
    }
    const execToken = execLogin.body.data.token;
    console.log("   Logged in successfully!");

    // 4. Recommend request as OS Executive
    console.log(`\n👍 4. Recommending Outward request #${requestId} as osexec1...`);
    const recommendReq = await apiCall('POST', `/api/v1/outward-requests/${requestId}/recommend`, { comment: 'Verified with work order BHEL-WO-2026-09. Recommended.' }, execToken);
    if (recommendReq.status !== 200) {
      throw new Error(`Recommendation failed: ${JSON.stringify(recommendReq.body)}`);
    }
    console.log("   Recommendation successful!");

    // Wait 2 seconds for asynchronous email sending
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 5. Login as Section Head
    console.log("\n🔑 5. Logging in as sectionhead1...");
    const headLogin = await apiCall('POST', '/api/v1/auth/login', { username: 'sectionhead1', password: 'admin123' });
    if (headLogin.status !== 200) {
      throw new Error(`Section Head login failed: ${JSON.stringify(headLogin.body)}`);
    }
    const headToken = headLogin.body.data.token;
    console.log("   Logged in successfully!");

    // 6. Approve request as Section Head
    console.log(`\n✔️ 6. Approving Outward request #${requestId} as sectionhead1...`);
    const approveReq = await apiCall('POST', `/api/v1/outward-requests/${requestId}/approve`, { comment: 'Approved by Section Head' }, headToken);
    if (approveReq.status !== 200) {
      throw new Error(`Approval failed: ${JSON.stringify(approveReq.body)}`);
    }
    console.log("   Approval successful!");

    // Wait 2 seconds for asynchronous email sending
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 7. Generate Gatepass
    console.log(`\n🎫 7. Generating gatepass for request #${requestId} as sectionhead1...`);
    const generateGp = await apiCall('POST', `/api/v1/gatepasses/outward/${requestId}/generate`, {}, headToken);
    if (generateGp.status !== 201 && generateGp.status !== 200) {
      throw new Error(`Gatepass generation failed: ${JSON.stringify(generateGp.body)}`);
    }
    console.log("   Gatepass and PDF generated successfully!");

    // Wait 2 seconds for asynchronous email sending
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 8. Query Email Logs (as Admin)
    console.log("\n📊 8. Querying MySQL email logs (as Admin)...");
    const adminLogin = await apiCall('POST', '/api/v1/auth/login', { username: 'admin', password: 'admin123' });
    if (adminLogin.status !== 200) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLogin.body)}`);
    }
    const adminToken = adminLogin.body.data.token;

    const emailLogs = await apiCall('GET', '/api/v1/email-logs?limit=5', null, adminToken);
    console.log("\n=== LATEST EMAIL LOGS IN DATABASE ===");
    console.log(JSON.stringify(emailLogs.body.data, null, 2));

    console.log("\n✅ All automated email workflow tests completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Test failed with error:", err.message);
    process.exit(1);
  }
}

main();
