const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
function isPasswordHash(value) {
    return typeof value === 'string' && value.startsWith('scrypt$');
}
async function hashPassword(password) {
    if (typeof password !== 'string' || password.length < 1) {
        throw new Error('Password is required');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
    return `scrypt$${SCRYPT_OPTIONS.N}$${SCRYPT_OPTIONS.r}$${SCRYPT_OPTIONS.p}$${salt}$${derivedKey.toString('hex')}`;
}
async function verifyPassword(password, storedHash) {
    if (!password || !isPasswordHash(storedHash))
        return false;
    const parts = storedHash.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt')
        return false;
    const [, n, r, p, salt, keyHex] = parts;
    const expectedKey = Buffer.from(keyHex, 'hex');
    if (!expectedKey.length)
        return false;
    const derivedKey = await scrypt(password, salt, expectedKey.length, {
        N: Number(n),
        r: Number(r),
        p: Number(p),
        maxmem: 32 * 1024 * 1024
    });
    return crypto.timingSafeEqual(derivedKey, expectedKey);
}
module.exports = { hashPassword, verifyPassword, isPasswordHash };
