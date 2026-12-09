import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const venueUuidParamSchema = uuidSchema;

const latitudeSchema = z.number().min(-90).max(90);
const longitudeSchema = z.number().min(-180).max(180);

export const createVenueSchema = z
  .object({
    name: z.string().trim().min(2).max(255),
    locationNote: z.string().trim().max(2000).nullable().optional(),
    mapLat: latitudeSchema.nullable().optional(),
    mapLng: longitudeSchema.nullable().optional(),
    mapImageUrl: z.string().url().max(512).nullable().optional(),
  })
  .strict()
  .refine(
    (data) =>
      (data.mapLat === undefined || data.mapLat === null) ===
      (data.mapLng === undefined || data.mapLng === null),
    {
      message: '`mapLat` and `mapLng` must both be provided together or both omitted',
      path: ['mapLng'],
    },
  );

export type CreateVenueInput = z.infer<typeof createVenueSchema>;

export const updateVenueSchema = z
  .object({
    name: z.string().trim().min(2).max(255).optional(),
    locationNote: z.string().trim().max(2000).nullable().optional(),
    mapLat: latitudeSchema.nullable().optional(),
    mapLng: longitudeSchema.nullable().optional(),
    mapImageUrl: z.string().url().max(512).nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateVenueInput = z.infer<typeof updateVenueSchema>;

export const listVenuesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListVenuesQuery = z.infer<typeof listVenuesQuerySchema>;

export class CreateVenueSwaggerDto {
  @ApiProperty({ example: 'สนามฟุตบอลกลาง อาคารพลศึกษา' })
  name!: string;

  @ApiPropertyOptional({ example: 'ประตู 2 ฝั่งหอพักนักศึกษา' })
  locationNote?: string | null;

  @ApiPropertyOptional({ example: 13.8199 })
  mapLat?: number | null;

  @ApiPropertyOptional({ example: 100.0398 })
  mapLng?: number | null;
}

export class UpdateVenueSwaggerDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  locationNote?: string | null;

  @ApiPropertyOptional()
  mapLat?: number | null;

  @ApiPropertyOptional()
  mapLng?: number | null;
}
