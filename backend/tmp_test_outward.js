const { listOutwardRequests } = require('./models/outward.model');

(async () => {
  try {
    const result = await listOutwardRequests({});
    console.log('RESULT', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('ERROR', err.stack || err);
  }
})();
