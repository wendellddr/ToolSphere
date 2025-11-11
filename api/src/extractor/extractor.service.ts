import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { YoutubeExtractRequestDto } from './dto/youtube-extract-request.dto';

const ALLOWED_HOST_SUFFIXES = [
  'youtube.com',
  'www.youtube.com',
  'music.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
];

@Injectable()
export class ExtractorService {
  private readonly logger = new Logger(ExtractorService.name);
  private readonly ytdlpBinary: string;

  constructor(private readonly configService: ConfigService) {
    this.ytdlpBinary = this.configService.get<string>('YTDLP_PATH', 'yt-dlp');
  }

  async handleDownload(dto: YoutubeExtractRequestDto, res: Response): Promise<void> {
    const url = dto.url.trim();
    const mode = dto.mode === 'video' ? 'video' : 'audio';

    if (!this.isAllowedUrl(url)) {
      throw new BadRequestException('Provide a valid YouTube URL.');
    }

    let tempDir: string | undefined;
    try {
      this.logger.debug(`Creating temp dir for download: ${url}`);
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'toolsphere-yt-'));
    } catch (error) {
      this.logger.error('Failed to create temporary directory', error as Error);
      throw new InternalServerErrorException('Failed to prepare temporary directory.');
    }

    try {
      await this.runYtDlp(url, mode, tempDir);
      const { fileName, filePath } = await this.resolveOutputFile(tempDir, mode);
      const downloadName = this.createDownloadName(fileName);
      this.logger.debug(`Resolved output file: ${fileName} (downloaded as: ${downloadName})`);
      await this.sendFile(res, filePath, downloadName);
    } finally {
      await this.cleanupDir(tempDir);
    }
  }

  private async runYtDlp(url: string, mode: 'audio' | 'video', tempDir: string): Promise<void> {
    const args = this.buildArgs(url, mode, tempDir);
    this.logger.log(`Spawning ${this.ytdlpBinary} ${args.join(' ')}`);

    await new Promise<void>((resolve, reject) => {
      const child = spawn(this.ytdlpBinary, args, { stdio: ['ignore', 'ignore', 'pipe'] });

      let stderr = '';

      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
      });

      child.on('error', (error) => {
        this.logger.error('Failed to start yt-dlp process', error);
        reject(new InternalServerErrorException('Could not start yt-dlp process.'));
      });

      child.on('close', (code) => {
        if (code === 0) {
          this.logger.log('yt-dlp finished successfully');
          resolve();
        } else {
          this.logger.error(`yt-dlp exited with code ${code}: ${stderr.trim()}`);
          reject(new InternalServerErrorException('yt-dlp exited with an error.'));
        }
      });
    });
  }

  private buildArgs(url: string, mode: 'audio' | 'video', tempDir: string): string[] {
    const outputTemplate = path.join(tempDir, '%(title).200B)s.%(ext)s');
    const baseArgs = [
      url,
      '--no-playlist',
      '--no-write-info-json',
      '--no-write-comments',
      '--no-write-subs',
      '--trim-filenames',
      '120',
      '-o',
      outputTemplate,
    ];

    if (mode === 'video') {
      baseArgs.push('-f', 'mp4');
    } else {
      baseArgs.push('-f', 'bestaudio/best', '--extract-audio', '--audio-format', 'mp3', '--prefer-ffmpeg');
    }

    return baseArgs;
  }

  private async resolveOutputFile(
    tempDir: string,
    mode: 'audio' | 'video',
  ): Promise<{ fileName: string; filePath: string }> {
    try {
      const files = await fs.readdir(tempDir);

      const preferredExtensions = mode === 'video' ? ['.mp4', '.mkv', '.mov'] : ['.mp3', '.m4a', '.opus', '.webm'];

    this.logger.debug(`Temp directory files: ${files.join(', ')}`);

    const mediaFile = files
        .filter((file) => preferredExtensions.some((ext) => file.toLowerCase().endsWith(ext)))
        .sort((a, b) => {
          const aIndex = preferredExtensions.findIndex((ext) => a.toLowerCase().endsWith(ext));
          const bIndex = preferredExtensions.findIndex((ext) => b.toLowerCase().endsWith(ext));
          return (aIndex === -1 ? preferredExtensions.length : aIndex) -
            (bIndex === -1 ? preferredExtensions.length : bIndex);
        })[0];

      if (!mediaFile) {
        throw new InternalServerErrorException('No output file was produced by yt-dlp.');
      }

      const fileName = mediaFile;
      const filePath = path.join(tempDir, fileName);
      return { fileName, filePath };
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      this.logger.error('Failed to read yt-dlp output directory', error as Error);
      throw new InternalServerErrorException('Failed to prepare download response.');
    }
  }

  private async sendFile(res: Response, filePath: string, fileName: string): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      res.download(filePath, fileName, (error) => {
        if (error) {
          this.logger.error('Failed to send file to client', error);
          reject(new InternalServerErrorException('Failed to send the file.'));
          return;
        }
        resolve();
      });
    });
  }

  private createDownloadName(fileName: string): string {
    const withoutIllegalChars = fileName.replace(/[\\/:*?"<>|]+/g, ' - ');
    const withSpaces = withoutIllegalChars.replace(/[_]+/g, ' ');
    return withSpaces.replace(/\s+/g, ' ').trim();
  }

  private async cleanupDir(directory?: string): Promise<void> {
    if (!directory) {
      return;
    }
    try {
      await fs.rm(directory, { recursive: true, force: true });
    } catch (error) {
      this.logger.warn('Failed to remove temp directory', error as Error);
    }
  }

  private isAllowedUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl);
      const hostname = parsed.hostname.toLowerCase();
      return ALLOWED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
    } catch {
      return false;
    }
  }
}


