/**
 * Use-Cases Module — AI Use-Case Portfolio and Prioritisation.
 */

import { Module } from '@nestjs/common';
import { UseCasesController } from './use-cases.controller';

@Module({
  controllers: [UseCasesController],
})
export class UseCasesModule {}
