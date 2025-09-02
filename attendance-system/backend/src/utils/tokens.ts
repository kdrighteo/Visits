import crypto from 'crypto';

/**
 * Generate a random token for password reset and email verification
 * @param length Length of the token (default: 32)
 * @returns Random token string
 */
export const generateRandomToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Hash a token using SHA-256
 * @param token Token to hash
 * @returns Hashed token
 */
export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Generate a 6-digit OTP for two-factor authentication
 * @returns 6-digit OTP as string
 */
export const generateOTP = (): string => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

/**
 * Generate a QR code token for guest check-in
 * @param guestId Guest ID
 * @param eventId Optional event ID
 * @returns JWT token for QR code
 */
export const generateQRCodeToken = (guestId: string, eventId?: string): string => {
  const payload = {
    guestId,
    eventId: eventId || null,
    type: 'guest_checkin',
    timestamp: Date.now(),
  };

  // In a real application, sign this with JWT
  // For now, we'll just return a base64 encoded string
  return Buffer.from(JSON.stringify(payload)).toString('base64');
};

/**
 * Verify a QR code token
 * @param token Token to verify
 * @returns Decoded token or null if invalid
 */
export const verifyQRCodeToken = (token: string): any => {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const payload = JSON.parse(decoded);
    
    // Verify required fields
    if (!payload.guestId || !payload.timestamp) {
      return null;
    }
    
    // Verify token is not too old (e.g., 24 hours)
    const tokenAge = Date.now() - payload.timestamp;
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (tokenAge > maxAge) {
      return null;
    }
    
    return payload;
  } catch (error) {
    return null;
  }
};
