import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const deriveKey = promisify(scrypt);
export async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const key = await deriveKey(password, salt, 64);
    return `scrypt$${salt}$${key.toString('hex')}`;
}
// Matches the existing seed format. Never accept legacy plaintext passwords.
export async function verifyPassword(password, stored) {
    if (!/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(stored))
        return false;
    const [, salt, hash] = stored.split('$');
    const key = await deriveKey(password, salt, 64);
    return timingSafeEqual(key, Buffer.from(hash, 'hex'));
}
