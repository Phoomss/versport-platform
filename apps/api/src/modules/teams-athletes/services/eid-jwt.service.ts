import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { generateUuidV7 } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import type { ApiEnv } from '../../../config/env.schema';
import type { EidJwtPayload } from '../interfaces/athletes.interfaces';

const EID_JWT_EXPIRES_IN = '180d';

/**
 * Digital Athlete E-ID Signed JWT Service (FR-04.3, DEC-SEC-005).
 * Uses dedicated `E_ID_JWT_SECRET` isolated from user login Access/Refresh JWT secrets.
 */
@Injectable()
export class EidJwtService {
  private readonly secret: string;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly jwtService: JwtService,
  ) {
    this.secret = this.configService.get('E_ID_JWT_SECRET', { infer: true });
  }

  async signEidToken(athleteId: string, eventId: string, teamId: string): Promise<string> {
    const payload: EidJwtPayload = {
      sub: athleteId,
      eid: eventId,
      tid: teamId,
      jti: generateUuidV7(),
      type: 'athlete_eid',
    };

    return this.jwtService.signAsync(payload, {
      secret: this.secret,
      expiresIn: EID_JWT_EXPIRES_IN,
    });
  }

  async verifyEidToken(rawToken: string): Promise<EidJwtPayload> {
    if (!rawToken || rawToken.startsWith('pending:') || rawToken.startsWith('revoked:')) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Invalid or inactive Athlete E-ID QR token',
      });
    }

    try {
      const payload = await this.jwtService.verifyAsync<EidJwtPayload>(rawToken, {
        secret: this.secret,
      });

      if (
        payload.type !== 'athlete_eid' ||
        typeof payload.sub !== 'string' ||
        typeof payload.eid !== 'string' ||
        typeof payload.tid !== 'string'
      ) {
        throw new Error('Malformed E-ID payload');
      }

      return payload;
    } catch {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Athlete E-ID QR token signature is invalid or expired',
      });
    }
  }
}
