const { StrKey } = require("@stellar/stellar-sdk");

function validateAccountId(id) {
  if (!id) throw Object.assign(new Error("Account ID is required."), { isValidation: true });
  if (!StrKey.isValidEd25519PublicKey(id))
    throw Object.assign(new Error(`Invalid Stellar account ID: "${id}".`), { isValidation: true });
}

function validateRequired(value, fieldName) {
  if (!value || String(value).trim() === "")
    throw Object.assign(new Error(`${fieldName} is required.`), { isValidation: true });
}

function validatePositiveNumber(value, fieldName) {
  const parsed = parseFloat(value);
  if (isNaN(parsed) || parsed <= 0)
    throw Object.assign(new Error(`${fieldName} must be a positive number.`), { isValidation: true });
  return parsed;
}

module.exports = { validateAccountId, validateRequired, validatePositiveNumber };
