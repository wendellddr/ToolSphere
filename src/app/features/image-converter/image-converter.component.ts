import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PreferencesService } from '../../services/preferences.service';
import { TelemetryService } from '../../services/telemetry.service';
import { TargetFormat } from '../../shared/models/tool.model';

type ConversionStatus = 'pending' | 'processing' | 'done' | 'error';

interface ConversionItem {
  id: string;
  file: File;
  name: string;
  sourceUrl: string;
  outputUrl: string | null;
  status: ConversionStatus;
  errorMessage?: string;
}

@Component({
  standalone: true,
  selector: 'app-image-converter',
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './image-converter.component.html',
  styleUrl: './image-converter.component.scss'
})
export class ImageConverterComponent implements OnDestroy {
  @ViewChild('fileInput', { static: false })
  fileInputRef?: ElementRef<HTMLInputElement>;

  private readonly preferences = inject(PreferencesService);
  private readonly telemetry = inject(TelemetryService);
  private readonly translate = inject(TranslateService);

  readonly acceptedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  readonly targets: { labelKey: string; value: TargetFormat }[] = [
    { labelKey: 'converter.formats.png', value: 'image/png' },
    { labelKey: 'converter.formats.jpg', value: 'image/jpeg' },
    { labelKey: 'converter.formats.webp', value: 'image/webp' },
  ];

  items: ConversionItem[] = [];
  selectedFormat: TargetFormat = this.preferences.outputFormat();
  quality = this.preferences.outputQuality();

  processing = false;
  private pendingRerun = false;

  errorMessage = '';

  get supportsQuality(): boolean {
    return this.selectedFormat !== 'image/png';
  }

  get hasItems(): boolean {
    return this.items.length > 0;
  }

  get canDownloadAll(): boolean {
    return this.hasItems && this.items.every((item) => item.status === 'done' && item.outputUrl);
  }

  ngOnDestroy(): void {
    this.disposeAllUrls();
  }

  onDropzoneClick(): void {
    this.fileInputRef?.nativeElement.click();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    void this.handleFiles(files);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    void this.handleFiles(files);
  }

  async handleFiles(files: File[]): Promise<void> {
    if (!files.length) {
      return;
    }

    const validFiles = files.filter((file) => this.acceptedTypes.includes(file.type.toLowerCase()));
    const ignoredCount = files.length - validFiles.length;

    if (ignoredCount > 0) {
      this.errorMessage = this.translate.instant('converter.errors.partial');
    } else {
      this.errorMessage = '';
    }

    if (!validFiles.length) {
      return;
    }

    for (const file of validFiles) {
      const item: ConversionItem = {
        id: this.createId(),
        file,
        name: file.name ? file.name.replace(/\.[^/.]+$/, '') : 'image',
        sourceUrl: URL.createObjectURL(file),
        outputUrl: null,
        status: 'pending',
      };
      this.items = [...this.items, item];
    }

    this.telemetry.track('conversion_batch_added', {
      count: validFiles.length,
      format: this.selectedFormat,
    });

    await this.convertPending();
  }

  onFormatChange(): void {
    this.preferences.setOutputFormat(this.selectedFormat);
    this.resetOutputs();
    void this.convertPending();
  }

  onQualityChange(): void {
    if (!this.supportsQuality) {
      return;
    }
    this.preferences.setOutputQuality(this.quality);
    this.resetOutputs();
    void this.convertPending();
  }

  removeItem(itemId: string): void {
    const item = this.items.find((entry) => entry.id === itemId);
    if (!item) {
      return;
    }
    this.revokeItemUrls(item);
    this.items = this.items.filter((entry) => entry.id !== itemId);
    this.telemetry.track('conversion_item_removed', { itemId, remaining: this.items.length });
  }

  retryItem(itemId: string): void {
    const item = this.items.find((entry) => entry.id === itemId);
    if (!item) {
      return;
    }
    if (item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
      item.outputUrl = null;
    }
    item.status = 'pending';
    item.errorMessage = undefined;
    this.telemetry.track('conversion_retry', { itemId });
    void this.convertPending();
  }

  downloadItem(itemId: string): void {
    const item = this.items.find((entry) => entry.id === itemId);
    if (!item || !item.outputUrl || item.status !== 'done') {
      return;
    }
    const extension = this.selectedFormat.split('/')[1];
    const anchor = document.createElement('a');
    anchor.href = item.outputUrl;
    anchor.download = `${item.name}.${extension === 'jpeg' ? 'jpg' : extension}`;
    document.body.append(anchor);
    anchor.click();
    requestAnimationFrame(() => anchor.remove());
    this.telemetry.track('conversion_download', {
      itemId,
      format: this.selectedFormat,
      size: item.file.size,
    });
  }

  downloadAll(): void {
    if (!this.canDownloadAll) {
      return;
    }
    for (const item of this.items) {
      if (item.outputUrl && item.status === 'done') {
        this.downloadItem(item.id);
      }
    }
    this.telemetry.track('conversion_download_all', {
      count: this.items.length,
      format: this.selectedFormat,
    });
  }

  clear(): void {
    this.disposeAllUrls();
    this.items = [];
    this.errorMessage = '';
    if (this.fileInputRef) {
      this.fileInputRef.nativeElement.value = '';
    }
    this.telemetry.track('conversion_clear');
  }

  formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    const exponent = bytes === 0 ? 0 : Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, exponent);
    return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
  }

  private async convertPending(): Promise<void> {
    if (this.processing) {
      this.pendingRerun = true;
      return;
    }
    this.processing = true;
    try {
      do {
        this.pendingRerun = false;
        for (const item of this.items) {
          if (item.status !== 'pending') {
            continue;
          }
          item.status = 'processing';
          try {
            const blob = await this.convertFile(item.file, this.selectedFormat, this.quality);
            if (item.outputUrl) {
              URL.revokeObjectURL(item.outputUrl);
            }
            item.outputUrl = URL.createObjectURL(blob);
            item.status = 'done';
            item.errorMessage = undefined;
            this.telemetry.track('conversion_success', {
              itemId: item.id,
              format: this.selectedFormat,
              size: item.file.size,
            });
          } catch (error) {
            console.error('Erro ao converter imagem:', error);
            item.status = 'error';
            item.errorMessage = this.translate.instant('converter.errors.single');
            this.telemetry.track('conversion_error', {
              itemId: item.id,
              format: this.selectedFormat,
            });
          }
        }
      } while (this.pendingRerun);
    } finally {
      this.processing = false;
    }
  }

  private async convertFile(file: File, targetFormat: TargetFormat, quality: number): Promise<Blob> {
    const image = await this.loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Contexto 2D não disponível.');
    }
    context.drawImage(image, 0, 0);

    const effectiveQuality = targetFormat === 'image/png' ? undefined : Math.min(Math.max(quality, 0.1), 1);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Falha ao gerar a imagem convertida.'));
            return;
          }
          resolve(blob);
        },
        targetFormat,
        effectiveQuality,
      );
    });
  }

  private async loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = (event) => {
        URL.revokeObjectURL(objectUrl);
        reject(event);
      };
      img.src = objectUrl;
    });
  }

  private resetOutputs(): void {
    for (const item of this.items) {
      if (item.outputUrl) {
        URL.revokeObjectURL(item.outputUrl);
        item.outputUrl = null;
      }
      item.status = 'pending';
      item.errorMessage = undefined;
    }
  }

  private disposeAllUrls(): void {
    for (const item of this.items) {
      this.revokeItemUrls(item);
    }
  }

  private revokeItemUrls(item: ConversionItem): void {
    URL.revokeObjectURL(item.sourceUrl);
    if (item.outputUrl) {
      URL.revokeObjectURL(item.outputUrl);
    }
  }

  private createId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

