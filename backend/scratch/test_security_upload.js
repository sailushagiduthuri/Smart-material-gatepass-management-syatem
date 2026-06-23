const http = require('http');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'mysecretkey';

const tokenAdmin = jwt.sign(
  { id: 1, username: 'admin', email: 'admin@bhel.com', role: 'Admin', role_name: 'Admin', vendorId: null },
  JWT_SECRET,
  { expiresIn: '1h' }
);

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

const tokenSecurity = jwt.sign(
  { id: 14, username: 'security1', email: 'security1@bhel.com', role: 'Security Officer', role_name: 'Security Officer', vendorId: null },
  JWT_SECRET,
  { expiresIn: '1h' }
);

function makeRequest(token, method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5050,
      path: path,
      method: method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...headers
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
    if (body && (!headers['Content-Type'] || headers['Content-Type'] === 'application/json')) {
      req.write(JSON.stringify(body));
    } else if (body) {
      req.write(body);
    }
    req.end();
  });
}

function uploadFileBuffer(token, filePath) {
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  const filename = path.basename(filePath);
  const fileContent = fs.readFileSync(filePath);

  const header = 
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="${filename}"\r\n` +
    `Content-Type: image/png\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;

  const payload = Buffer.concat([
    Buffer.from(header, 'utf8'),
    fileContent,
    Buffer.from(footer, 'utf8')
  ]);

  return makeRequest(token, 'POST', '/api/v1/uploads/security', payload, {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': payload.length
  });
}

async function run() {
  console.log('🧪 RUNNING FULL SECURITY PHOTO VERIFICATION E2E TEST...\n');

  const dummyFile = path.join(__dirname, 'dummy_verification_photo.png');
  fs.writeFileSync(dummyFile, 'mock png verification photo contents');

  try {
    // 1. Create Outward Request
    console.log('Step 1: Creating outward request as Vendor...');
    const createRes = await makeRequest(tokenVendor, 'POST', '/api/v1/outward-requests', {
      vendor_id: 1,
      material_name: 'Steel Plates (Grade A)',
      material_code: 'BHEL-STEEL-001',
      quantity: 15.5,
      unit: 'Tons',
      purpose: 'Fabrication of pressure vessel shell',
      vehicle_number: 'AP-39-TX-9999',
      expected_return_date: '2026-07-20'
    });
    console.log(`   Create Status: ${createRes.status}`);
    const requestId = createRes.body?.data?.id;
    if (!requestId) {
      throw new Error(`Failed to create request: ${JSON.stringify(createRes.body)}`);
    }
    console.log(`   Created Request ID: ${requestId}`);

    // 2. Recommend Request (OS Executive)
    console.log('\nStep 2: Recommending request as OS Executive...');
    const recommendRes = await makeRequest(tokenOS, 'POST', `/api/v1/outward-requests/${requestId}/recommend`, {
      comment: 'Recommended for approval. Documents verified.'
    });
    console.log(`   Recommend Status: ${recommendRes.status}`);
    if (recommendRes.status !== 200) {
      throw new Error(`Failed to recommend: ${JSON.stringify(recommendRes.body)}`);
    }

    // 3. Approve Request (Section Head)
    console.log('\nStep 3: Approving request as Section Head...');
    const approveRes = await makeRequest(tokenSection, 'POST', `/api/v1/outward-requests/${requestId}/approve`, {
      comment: 'Approved. Gatepass generation allowed.'
    });
    console.log(`   Approve Status: ${approveRes.status}`);
    if (approveRes.status !== 200) {
      throw new Error(`Failed to approve: ${JSON.stringify(approveRes.body)}`);
    }

    // 4. Generate Gatepass (Section Head)
    console.log('\nStep 4: Generating gatepass as Section Head...');
    const gpRes = await makeRequest(tokenSection, 'POST', `/api/v1/gatepasses/outward/${requestId}/generate`);
    console.log(`   Generate Status: ${gpRes.status}`);
    const gatepassId = gpRes.body?.data?.id;
    const gatepassNumber = gpRes.body?.data?.gatepass_number;
    if (!gatepassId) {
      throw new Error(`Failed to generate gatepass: ${JSON.stringify(gpRes.body)}`);
    }
    console.log(`   Generated Gatepass ID: ${gatepassId}, Number: ${gatepassNumber}`);

    // 5. Upload Security Photo (Security Officer)
    console.log('\nStep 5: Uploading verification photo as Security Officer...');
    const uploadRes = await uploadFileBuffer(tokenSecurity, dummyFile);
    console.log(`   Upload Status: ${uploadRes.status}`);
    const photoPath = uploadRes.body?.filePath;
    if (!photoPath) {
      throw new Error(`Failed to upload photo: ${JSON.stringify(uploadRes.body)}`);
    }
    console.log(`   Uploaded photo path: ${photoPath}`);

    // 6. Verify Gatepass with Uploaded Photo (Security Officer)
    console.log(`\nStep 6: Verifying gatepass "${gatepassNumber}" with photo path...`);
    const verifyRes = await makeRequest(tokenSecurity, 'POST', `/api/v1/gatepasses/${gatepassNumber}/verify`, {
      remarks: 'Verified vehicle AP-39-TX-9999 and steel plates payload.',
      attachment_path: photoPath
    });
    console.log(`   Verify Status: ${verifyRes.status}`);
    if (verifyRes.status !== 200) {
      throw new Error(`Failed to verify gatepass: ${JSON.stringify(verifyRes.body)}`);
    }
    console.log('   Gatepass verified successfully!');

    // 7. Validate Security Log in MySQL
    console.log('\nStep 7: Checking database row in security_logs...');
    const pool = require('../config/database');
    const [rows] = await pool.query('SELECT * FROM security_logs WHERE gatepass_id = ? AND action = "verify" ORDER BY id DESC LIMIT 1', [gatepassId]);
    console.log('   Security log from MySQL:', JSON.stringify(rows[0], null, 2));

    if (rows[0] && rows[0].attachment_path === photoPath) {
      console.log('\n🎉 SUCCESS: E2E security verification photo upload & DB storage test passed!');
    } else {
      console.error('\n❌ FAILURE: Database attachment_path did not match uploaded photo path');
    }

  } catch (err) {
    console.error('\n🔴 Error in E2E workflow execution:', err.message);
    if (err.stack) console.error(err.stack);
  } finally {
    try {
      if (fs.existsSync(dummyFile)) fs.unlinkSync(dummyFile);
    } catch (e) {}
  }

  process.exit(0);
}

run();
