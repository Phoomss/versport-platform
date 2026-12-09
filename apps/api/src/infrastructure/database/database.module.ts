import { Global, Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { DatabaseHealthIndicator } from './database-health.indicator';
import { TenantPrismaService } from './tenant-prisma.service';

@Global()
@Module({
  imports: [TerminusModule],
  providers: [TenantPrismaService, DatabaseHealthIndicator],
  exports: [TenantPrismaService, DatabaseHealthIndicator],
})
export class DatabaseModule {}
