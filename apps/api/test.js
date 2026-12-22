const bcryptjs = require('bcryptjs');
const hash = '$2b$12$lg1byYLvdKGC6JUiO9lw9uqE7OynatyhUiwexZQZHDS2w9qoS7bhW';
const fixedHash = hash.replace(/^\$2b\$/, '$2a$');
console.log('Original:', hash);
console.log('Fixed:', fixedHash);
bcryptjs.compare('password12345', fixedHash).then(console.log);
