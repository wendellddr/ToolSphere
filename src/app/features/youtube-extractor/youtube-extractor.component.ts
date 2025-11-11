import { CommonModule } from '@angular/common';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TelemetryService } from '../../services/telemetry.service';

type DownloadMode = 'audio' | 'video';
type DownloadStatus = 'idle' | 'processing' | 'success' | 'error';

interface StatusMessage {
  type: 'info' | 'success' | 'error';
  text: string;
}

@Component({
  standalone: true,
  selector: 'app-youtube-extractor',
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './youtube-extractor.component.html',
  styleUrl: './youtube-extractor.component.scss'
})
export class YoutubeExtractorComponent implements OnDestroy {
  url = '';
  mode: DownloadMode = 'audio';

  readonly status = signal<DownloadStatus>('idle');
  readonly message = signal<StatusMessage | null>(null);
  readonly progress = signal<number | null>(null);
  readonly downloadedBytes = signal<number>(0);
  readonly totalBytes = signal<number | null>(null);

  private readonly telemetry = inject(TelemetryService);
  private readonly translate = inject(TranslateService);
  private activeController: AbortController | null = null;
  private lastDownloadedFile = '';

  get isProcessing(): boolean {
    return this.status() === 'processing';
  }

  get lastFileName(): string {
    return this.lastDownloadedFile;
  }

  ngOnDestroy(): void {
    this.activeController?.abort();
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await this.download();
  }

  async download(): Promise<void> {
    const trimmedUrl = this.url.trim();
    if (!trimmedUrl.length) {
      this.status.set('error');
      this.message.set({
        type: 'error',
        text: this.translate.instant('youtubeExtractor.errors.empty'),
      });
      return;
    }

    this.activeController?.abort();

    const controller = new AbortController();
    this.activeController = controller;
    this.status.set('processing');
    this.message.set({
      type: 'info',
      text: this.translate.instant('youtubeExtractor.messages.processing'),
    });
    this.lastDownloadedFile = '';
    this.progress.set(0);
    this.downloadedBytes.set(0);
    this.totalBytes.set(null);

    try {
      const endpoint = this.buildEndpoint('/api/youtube-extractor');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: trimmedUrl,
          mode: this.mode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorMessage = await this.parseErrorResponse(response);
        throw new Error(errorMessage);
      }

      const blob = await this.readResponseWithProgress(response);
      if (!blob.size) {
        throw new Error(this.translate.instant('youtubeExtractor.errors.emptyFile'));
      }

      const fileName =
        this.resolveFileName(response.headers.get('Content-Disposition')) ?? this.defaultFileName();

      this.triggerDownload(blob, fileName);
      this.lastDownloadedFile = fileName;

      this.status.set('success');
      this.message.set({
        type: 'success',
        text: this.translate.instant('youtubeExtractor.messages.success', { fileName }),
      });
      this.telemetry.track('youtube_extractor_success', { mode: this.mode });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        this.status.set('idle');
        this.progress.set(null);
        this.downloadedBytes.set(0);
        this.totalBytes.set(null);
        return;
      }

      const fallbackMessage =
        error instanceof Error ? error.message : this.translate.instant('youtubeExtractor.errors.generic');

      this.status.set('error');
      this.message.set({
        type: 'error',
        text: fallbackMessage,
      });
      this.telemetry.track('youtube_extractor_error', { mode: this.mode, message: fallbackMessage });
    } finally {
      this.progress.set(null);
      this.downloadedBytes.set(0);
      this.totalBytes.set(null);
      if (this.activeController === controller) {
        this.activeController = null;
      }
    }
  }

  private resolveFileName(disposition: string | null): string | null {
    if (!disposition) {
      return null;
    }

    const filenameStarMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
    if (filenameStarMatch?.[1]) {
      try {
        return decodeURIComponent(filenameStarMatch[1]);
      } catch {
        // ignore decode errors and fall back to other strategies
      }
    }

    const filenameMatch = disposition.match(/filename="([^"]+)"/i);
    if (filenameMatch?.[1]) {
      return filenameMatch[1];
    }

    return null;
  }

  private defaultFileName(): string {
    return this.mode === 'video' ? 'video.mp4' : 'audio.mp3';
  }

  private triggerDownload(blob: Blob, fileName: string): void {
    const safeName = fileName.replace(/[\\/:*?"<>|]+/g, '_');
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = safeName;
    document.body.append(anchor);
    anchor.click();
    requestAnimationFrame(() => {
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    });
  }

  private async parseErrorResponse(response: Response): Promise<string> {
    const contentType = response.headers.get('Content-Type') ?? '';

    try {
      if (contentType.includes('application/json')) {
        const payload = await response.json();
        if (payload && typeof payload === 'object' && 'message' in payload) {
          const message = String(payload.message);
          return message.length ? message : this.translate.instant('youtubeExtractor.errors.generic');
        }
      } else {
        const text = (await response.text()).trim();
        if (text.length) {
          return text;
        }
      }
    } catch {
      // ignore parsing errors and fall back to generic message
    }

    if (response.status === 400) {
      return this.translate.instant('youtubeExtractor.errors.invalidUrl');
    }

    return this.translate.instant('youtubeExtractor.errors.generic');
  }

  private buildEndpoint(pathname: string): string {
    const base = resolveApiBase();
    if (!base) {
      return pathname;
    }
    return `${base.replace(/\/$/, '')}${pathname}`;
  }

  private async readResponseWithProgress(response: Response): Promise<Blob> {
    const contentLengthHeader = response.headers.get('Content-Length');
    const total = contentLengthHeader ? Number(contentLengthHeader) : NaN;
    if (!response.body || Number.isNaN(total)) {
      return response.blob();
    }

    this.totalBytes.set(total);

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      if (value) {
        chunks.push(value);
        received += value.length;
        this.downloadedBytes.set(received);
        const percent = Math.min(100, Math.round((received / total) * 100));
        this.progress.set(percent);
      }
    }

    return new Blob(chunks, { type: response.headers.get('Content-Type') ?? 'application/octet-stream' });
  }

  formatBytes(value: number | null): string {
    if (value === null) {
      return '';
    }
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (value === 0) {
      return '0 B';
    }
    const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
    const converted = value / Math.pow(1024, exponent);
    return `${converted.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
  }
}

function resolveApiBase(): string {
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="toolsphere-api-base"]');
    const content = meta?.getAttribute('content');
    if (content) {
      return content;
    }
  }

  if (typeof window !== 'undefined') {
    const globalWindow = window as unknown as ApiBaseWindow;
    if (typeof globalWindow.__TOOLSPHERE_API_BASE__ === 'string') {
      return globalWindow.__TOOLSPHERE_API_BASE__;
    }

    if (window.location?.hostname === 'localhost' || window.location?.hostname === '127.0.0.1') {
      return 'http://localhost:5001';
    }
  }

  return '';
}

interface ApiBaseWindow {
  __TOOLSPHERE_API_BASE__?: string;
}

