import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExtractorController } from './extractor.controller';
import { ExtractorService } from './extractor.service';

@Module({
  imports: [ConfigModule],
  controllers: [ExtractorController],
  providers: [ExtractorService],
})
export class ExtractorModule {}


