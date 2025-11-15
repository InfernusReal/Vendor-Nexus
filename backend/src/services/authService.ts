import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  vendorId?: string;
}

export class AuthService {
  /**
   * Hash password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, config.bcryptRounds);
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate JWT token
   */
  static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresInSeconds });
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token: string): JWTPayload {
    return jwt.verify(token, config.jwtSecret) as JWTPayload;
  }

  /**
   * Generate refresh token (longer expiry)
   */
  static generateRefreshToken(payload: JWTPayload): string {
    return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtRefreshExpiresInSeconds });
  }

  /**
   * Hash token for storage/lookup
   */
  static hashToken(token: string): string {
    return crypto.createHash('sha512').update(token).digest('hex');
  }
}
