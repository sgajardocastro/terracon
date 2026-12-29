module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'secret',
  jwtEncryptSecret: process.env.JWT_ENCRYPT_SECRET || 'encrypt-secret',
  legacyJwtSecret: 'clave_super_secreta_firma',
  legacyJwtEncryptSecret: 'clave_super_secreta_cifrado',
  tokenExpiresIn: '24h',
};
