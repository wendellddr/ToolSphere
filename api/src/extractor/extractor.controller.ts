import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { type Response } from 'express';
import { ExtractorService } from './extractor.service';
import { YoutubeExtractRequestDto } from './dto/youtube-extract-request.dto';

@Controller('api')
export class ExtractorController {
  constructor(private readonly extractorService: ExtractorService) {}

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Post('youtube-extractor')
  @HttpCode(HttpStatus.OK)
  async download(
    @Body() dto: YoutubeExtractRequestDto,
    @Res() res: Response,
  ): Promise<void> {
    const { url } = dto;
    if (!url) {
      throw new BadRequestException('Provide a valid YouTube URL.');
    }

    await this.extractorService.handleDownload(dto, res);
  }
}


