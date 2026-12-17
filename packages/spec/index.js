const vectors = require('./vectors.json');
const schema = require('./schema.json');
const regex = require('./regex.json');
const version = require('./version.json');

const suites = {
  'memo-text-utf8': require('./vectors/memo-text-utf8.json'),
  'memo-binary': require('./vectors/memo-binary.json'),
  'memo-encrypted': require('./vectors/memo-encrypted.json'),
  'memo-id': require('./vectors/memo-id.json'),
  'memo-json': require('./vectors/memo-json.json'),
  'memo-uri': require('./vectors/memo-uri.json'),
  'memo-keys': require('./vectors/memo-keys.json'),
  'memo-encryption': require('./vectors/memo-encryption.json'),
  'memo-decryption': require('./vectors/memo-decryption.json'),
  'memo-validation': require('./vectors/memo-validation.json'),
  'memo-roundtrip': require('./vectors/memo-roundtrip.json')
};

module.exports = {
  vectors,
  schema,
  regex,
  version,
  specVersion: version,
  suites,
  ...suites
};
