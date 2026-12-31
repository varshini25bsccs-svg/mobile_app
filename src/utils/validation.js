import { STAFF_ROLES } from '../models/sample';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[0-9\s\-()]{8,15}$/;

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return null;
}

export function validateRole(role) {
  if (!role || !STAFF_ROLES.includes(role)) {
    return 'Please select a valid staff role.';
  }
  return null;
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  if (!PHONE_REGEX.test(phone.trim())) return 'Enter a valid phone number.';
  return null;
}

export function validateRequired(value, label = 'This field') {
  if (!value || !String(value).trim()) return `${label} is required.`;
  return null;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailErr = validateEmail(email);
  const passErr = validatePassword(password);
  if (emailErr) errors.email = emailErr;
  if (passErr) errors.password = passErr;
  return errors;
}

export function validateRegisterForm({
  fullName,
  email,
  phone,
  password,
  confirmPassword,
  role,
}) {
  const errors = {};
  const nameErr = validateRequired(fullName, 'Full name');
  const emailErr = validateEmail(email);
  const phoneErr = validatePhone(phone);
  const passErr = validatePassword(password);
  const confirmErr = validateConfirmPassword(password, confirmPassword);
  const roleErr = validateRole(role);
  if (nameErr) errors.fullName = nameErr;
  if (emailErr) errors.email = emailErr;
  if (phoneErr) errors.phone = phoneErr;
  if (passErr) errors.password = passErr;
  if (confirmErr) errors.confirmPassword = confirmErr;
  if (roleErr) errors.role = roleErr;
  return errors;
}

export function validateSampleForm({
  patientId,
  patientName,
  patientPhone,
  testType,
  collectionDate,
  collectionTime,
  priority,
}) {
  const errors = {};
  if (!patientId || !patientId.trim()) errors.patientId = 'Patient ID is required.';
  if (!patientName || !patientName.trim()) errors.patientName = 'Patient name is required.';
  const phoneErr = validatePhone(patientPhone);
  if (phoneErr) errors.patientPhone = phoneErr;
  if (!testType) errors.testType = 'Please select a test type.';
  if (!collectionDate || !collectionDate.trim()) errors.collectionDate = 'Collection date is required.';
  if (!collectionTime || !collectionTime.trim()) errors.collectionTime = 'Collection time is required.';
  if (!priority) errors.priority = 'Please select a priority.';
  return errors;
}
