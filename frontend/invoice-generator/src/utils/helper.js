export const CURRENCY_SYMBOL = "৳";

export const formatCurrency = (amount) => {
  const num = Number(amount);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `${CURRENCY_SYMBOL}${safeNum.toFixed(2)}`;
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Email is invalid";
  return "";
};

export const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return "";
};
