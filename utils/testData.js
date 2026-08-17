const data = require('../test-data/testData.json');

function uniqueEmail(prefix = 'pw') {
  return `${prefix}.${Date.now()}@example.com`;
  
}

module.exports = {
  data,
  uniqueEmail,
};
