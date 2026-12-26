const messages: Record<string, string> = {
  invalid_credentials: "The email or password is wrong",
  email_not_confirmed: "Please confirm your email first",
  otp_expired: "This code is wrong or too old. Ask for a new one.",
  signup_disabled: "New accounts are closed right now",
  weak_password: "Use at least 8 characters with letters and numbers",
  same_password: "The new password must be different from the old one",
  current_password_required: "Type your current password",
  current_password_mismatch: "Your current password is wrong",
  user_already_exists: "This email already has an account. Try to sign in.",
  email_exists: "This email already has an account",
  email_address_not_authorized: "We cannot send emails to this address yet",
  email_address_invalid: "Please use a real email address",
  over_email_send_rate_limit: "Too many emails. Please wait a few minutes.",
  over_request_rate_limit: "Too many tries. Please wait a few minutes.",
  mfa_verification_failed: "This code is wrong. Check the time on your phone.",
  session_expired: "Please sign in again",
};

/** Turns an error from Supabase Auth into a sentence for the visitor. */
export function authMessage(error: Error): string {
  if (error.name === "NotAllowedError" || /timed out|not allowed|abort/i.test(error.message)) return "The passkey was cancelled";
  const code = "code" in error ? String(error.code) : "";
  return messages[code] ?? "That did not work. Please try again.";
}
