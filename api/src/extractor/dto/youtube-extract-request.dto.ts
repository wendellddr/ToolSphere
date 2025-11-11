import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, IsUrl } from 'class-validator';

export type DownloadMode = 'audio' | 'video';

export class YoutubeExtractRequestDto {
  @IsString()
  @IsUrl()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  url!: string;

  @IsString()
  @IsOptional()
  @IsIn(['audio', 'video'])
  mode?: DownloadMode;
}


