const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordRules = [
  { key: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { key: 'number', label: 'At least one number', test: (value) => /\d/.test(value) },
  { key: 'special', label: 'At least one special character', test: (value) => /[^A-Za-z0-9]/.test(value) }
];

export const validateEmail = (email) => {
  if (!email.trim()) return 'Email is required.';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
  return null;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Password is required.';
  return errors;
};

export const validateSignup = ({ displayName, email, password, confirmPassword }) => {
  const errors = {};
  const name = displayName.trim();
  if (name.length < 3) errors.displayName = 'Racer name must be at least 3 characters.';
  else if (name.length > 20) errors.displayName = 'Racer name must be at most 20 characters.';
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  const failed = passwordRules.filter((rule) => !rule.test(password));
  if (failed.length) errors.password = `Password needs: ${failed.map((rule) => rule.label.toLowerCase()).join(', ')}.`;
  if (!confirmPassword) errors.confirmPassword = 'Repeat your password.';
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
};
