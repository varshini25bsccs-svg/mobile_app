import * as Crypto from 'expo-crypto';
import { STORAGE_KEYS, getItem, setItem, removeItem } from './storageService';

/**
 * Local authentication service structured so a secure backend API
 * can replace these methods without modifying UI components.
 * Passwords are NEVER stored in plain text (salted SHA-256 hash).
 */

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

function generateSalt() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function sanitizeUser(account) {
  if (!account) return null;
  const { passwordHash, passwordSalt, ...safe } = account;
  return safe;
}

export async function getStoredSession() {
  return getItem(STORAGE_KEYS.SESSION, null);
}

export async function clearSession() {
  return removeItem(STORAGE_KEYS.SESSION);
}

export async function registerStaff({ fullName, email, phone, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await getItem(STORAGE_KEYS.STAFF_ACCOUNTS, []);

  const exists = accounts.some((a) => a.email === normalizedEmail);
  if (exists) {
    throw new Error('An account with this email already exists.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    id: `STAFF-${Date.now()}`,
    accountType: 'staff',
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    role,
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await setItem(STORAGE_KEYS.STAFF_ACCOUNTS, [...accounts, newAccount]);
  const safeUser = sanitizeUser(newAccount);
  await setItem(STORAGE_KEYS.SESSION, safeUser);
  return safeUser;
}

export async function loginStaff({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await getItem(STORAGE_KEYS.STAFF_ACCOUNTS, []);
  const account = accounts.find((a) => a.email === normalizedEmail);

  if (!account) {
    throw new Error('No staff account found with this email.');
  }

  const computedHash = await hashPassword(password, account.passwordSalt);
  if (computedHash !== account.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const safeUser = sanitizeUser(account);
  await setItem(STORAGE_KEYS.SESSION, safeUser);
  return safeUser;
}

export async function updateStaffProfile({ id, fullName, phone }) {
  const accounts = await getItem(STORAGE_KEYS.STAFF_ACCOUNTS, []);
  const index = accounts.findIndex((a) => a.id === id);
  if (index === -1) throw new Error('Account not found.');

  accounts[index] = {
    ...accounts[index],
    fullName: fullName.trim(),
    phone: phone.trim(),
  };

  await setItem(STORAGE_KEYS.STAFF_ACCOUNTS, accounts);
  const safeUser = sanitizeUser(accounts[index]);
  await setItem(STORAGE_KEYS.SESSION, safeUser);
  return safeUser;
}

export async function changeStaffPassword({ id, currentPassword, newPassword }) {
  const accounts = await getItem(STORAGE_KEYS.STAFF_ACCOUNTS, []);
  const index = accounts.findIndex((a) => a.id === id);
  if (index === -1) throw new Error('Account not found.');

  const currentHash = await hashPassword(currentPassword, accounts[index].passwordSalt);
  if (currentHash !== accounts[index].passwordHash) {
    throw new Error('Current password is incorrect.');
  }

  const newSalt = generateSalt();
  const newHash = await hashPassword(newPassword, newSalt);
  accounts[index] = {
    ...accounts[index],
    passwordSalt: newSalt,
    passwordHash: newHash,
  };

  await setItem(STORAGE_KEYS.STAFF_ACCOUNTS, accounts);
  return true;
}

export async function registerPatient({ fullName, email, phone, patientId, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await getItem(STORAGE_KEYS.PATIENT_ACCOUNTS, []);

  if (accounts.some((a) => a.email === normalizedEmail)) {
    throw new Error('A patient account with this email already exists.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const newPatient = {
    id: `PAT-ACC-${Date.now()}`,
    accountType: 'patient',
    patientId: patientId.trim().toUpperCase(),
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await setItem(STORAGE_KEYS.PATIENT_ACCOUNTS, [...accounts, newPatient]);
  const safeUser = sanitizeUser(newPatient);
  await setItem(STORAGE_KEYS.SESSION, safeUser);
  return safeUser;
}

export async function loginPatient({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await getItem(STORAGE_KEYS.PATIENT_ACCOUNTS, []);
  const account = accounts.find((a) => a.email === normalizedEmail);

  if (!account) {
    throw new Error('No patient account found with this email.');
  }

  const computedHash = await hashPassword(password, account.passwordSalt);
  if (computedHash !== account.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const safeUser = sanitizeUser(account);
  await setItem(STORAGE_KEYS.SESSION, safeUser);
  return safeUser;
}
