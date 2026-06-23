const http = require('http');

function doRequest(path, method, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: 5050,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data ? Buffer.byteLength(data) : 0,
      },
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let chunks = '';
      res.on('data', (c) => chunks += c);
      res.on('end', () => {
        try {
          const parsed = chunks ? JSON.parse(chunks) : null;
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: chunks });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  try {
    console.log('Logging in as admin...');
    const loginResp = await doRequest('/api/v1/auth/login', 'POST', { username: 'admin', password: 'admin123' });
    console.log('Login response:', loginResp.statusCode, JSON.stringify(loginResp.body));
    const token = loginResp.body && loginResp.body.data && loginResp.body.data.token;
    if (!token) {
      console.error('No token found in login response');
      process.exit(2);
    }

    console.log('Using token length:', token.length);

    const vendor = {
      code: 'VEND-AUTO-002',
      name: 'TMP Vendor Test Node',
      contact_person: 'Node Test',
      email: 'nodetest@example.com',
      phone: '9000000001',
      address: 'Node Test Address',
      status: 'approved',
      gst_number: '36AAAAA0000A1Z0'
    };

    console.log('Creating vendor...');
    const createResp = await doRequest('/api/v1/vendors', 'POST', vendor, token);
    console.log('Create response:', createResp.statusCode, JSON.stringify(createResp.body));
  } catch (err) {
    console.error('Error during test:', err);
    process.exit(1);
  }
})();
