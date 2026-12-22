import { randomUUID } from "node:crypto";
import { databasePool, queryOne, required } from "./db.js";
export const publicUserColumns = 'id, email, name, "phoneNumber", "firstName", "lastName", role, "createdAt"';
export const memberColumns = publicUserColumns + ', "isActive", "updatedAt"';
const credentialColumns = memberColumns + ', password, "sessionVersion"';
export async function createUser(input, db = databasePool()) {
    return required(await queryOne(db, 'INSERT INTO users (id, email, password, name, "phoneNumber", "firstName", "lastName", role, "isActive", "updatedAt")' +
        ' VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING ' + memberColumns, [randomUUID(), input.email, input.password, input.name, input.phoneNumber ?? null,
        input.firstName ?? null, input.lastName ?? null, input.role ?? "USER",
        input.isActive ?? true, new Date()]));
}
export function publicUser(user) {
    const { isActive: _isActive, updatedAt: _updatedAt, ...data } = user;
    return data;
}
export function userByEmail(email) {
    return queryOne(databasePool(), "SELECT " + credentialColumns + " FROM users WHERE email = $1", [email]);
}
export function publicUserById(id) {
    return queryOne(databasePool(), "SELECT " + publicUserColumns + " FROM users WHERE id = $1", [id]);
}
export function userSession(id) {
    return queryOne(databasePool(), 'SELECT "isActive", "sessionVersion", role, name, email FROM users WHERE id = $1', [id]);
}
export function userPassword(id) {
    return queryOne(databasePool(), 'SELECT id, "isActive", "sessionVersion", password FROM users WHERE id = $1', [id]);
}
export async function changePassword(user, password) {
    const changed = await queryOne(databasePool(), 'UPDATE users SET password = $1, "sessionVersion" = "sessionVersion" + 1, "updatedAt" = $2' +
        ' WHERE id = $3 AND password = $4 AND "sessionVersion" = $5 AND "isActive" RETURNING id', [password, new Date(), user.id, user.password, user.sessionVersion]);
    return changed !== null;
}
