/**
 * Business-Case Module — ROI Calculator with fictional assumptions.
 */

import { Module } from '@nestjs/common';
import { BusinessCaseController } from './business-case.controller';

@Module({
  controllers: [BusinessCaseController],
})
export class BusinessCaseModule {}
