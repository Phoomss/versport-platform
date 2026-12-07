import { uuidv7 } from 'uuidv7';

/**
 * Generates a time-ordered UUID v7 primary key (DEC-DB-002 / SRS-DATA-02).
 */
export function generateUuidV7(): string {
  return uuidv7();
}
