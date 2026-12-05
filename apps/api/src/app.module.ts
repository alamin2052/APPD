import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';

/**
 * Modular monolith root. Feature modules are added per phase (auth, catalog,
 * inventory, orders, payments, ...) with strict boundaries; none yet.
 */
@Module({
  imports: [HealthModule],
})
export class AppModule {}
