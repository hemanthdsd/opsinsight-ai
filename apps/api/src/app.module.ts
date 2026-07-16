/**
 * OpsInsight AI — Root Application Module
 *
 * Registers all feature modules, database connection, and middleware.
 */

import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './modules/health/health.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { DeviationsModule } from './modules/deviations/deviations.module';
import { InvestigationsModule } from './modules/investigations/investigations.module';
import { ReviewModule } from './modules/review/review.module';
import { AuditModule } from './modules/audit/audit.module';
import { UseCasesModule } from './modules/use-cases/use-cases.module';
import { BusinessCaseModule } from './modules/business-case/business-case.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        database: config.get<string>('DATABASE_NAME', 'opsinsight'),
        username: config.get<string>('DATABASE_USER', 'opsinsight'),
        password: config.get<string>('DATABASE_PASSWORD', 'opsinsight_dev_password'),
        entities: [__dirname + '/database/entities/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: config.get<string>('NODE_ENV') === 'development',
        logging: config.get<string>('LOG_LEVEL') === 'debug',
      }),
    }),
    HealthModule,
    DashboardModule,
    DeviationsModule,
    InvestigationsModule,
    ReviewModule,
    AuditModule,
    UseCasesModule,
    BusinessCaseModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
