import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExtractorModule } from './extractor/extractor.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ExtractorModule,
  ],
})
export class AppModule {}
