// Decode a JWT payload (no verification; the backend verifies the signature).
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// Build the current user from an access token.
// Backend claims: sub = email, uid = user id, role = "ROLE_PATIENT" | ...
export function userFromToken(token) {
  const claims = decodeJwt(token);
  if (!claims) return null;
  return {
    id: claims.uid,
    email: claims.sub,
    role: (claims.role || '').replace('ROLE_', ''),
  };
}
