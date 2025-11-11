import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, OnDestroy, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { removeBackground } from '@imgly/background-removal';
import * as ort from 'onnxruntime-web';

@Component({
  standalone: true,
  selector: 'app-prismacut-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './prismacut.component.html',
  styleUrl: './prismacut.component.scss'
})
export class PrismacutComponent implements OnDestroy {
  @ViewChild('fileInput', { static: false })
  fileInputRef?: ElementRef<HTMLInputElement>;

  private readonly translate = inject(TranslateService);

  readonly acceptedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
  readonly maxFileSize = 20 * 1024 * 1024; // 20 MB

  isDragging = false;
  isProcessing = false;
  showResult = false;
  showActions = false;

  statusText = this.translate.instant('prismacut.status.processing');
  statusSuccess = false;
  statusError = false;

  originalSizeLabel = '';
  latestFileName = 'image';

  originalObjectUrl: string | null = null;
  processedObjectUrl: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const globalWindow = window as typeof window & { ort?: typeof ort };
      globalWindow.ort = globalWindow.ort || ort;
    }
  }

  ngOnDestroy(): void {
    this.revokeObjectUrls();
  }

  onDropzoneClick(): void {
    this.fileInputRef?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onSelectButton(event: MouseEvent): void {
    event.preventDefault();
    this.fileInputRef?.nativeElement.click();
  }

  onDragEnter(event: DragEvent): void {
    this.preventDefaults(event);
    this.isDragging = true;
  }

  onDragOver(event: DragEvent): void {
    this.preventDefaults(event);
  }

  onDragLeave(event: DragEvent): void {
    this.preventDefaults(event);
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    this.preventDefaults(event);
    this.isDragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  async handleFile(file: File): Promise<void> {
    if (!this.acceptedTypes.includes(file.type)) {
      this.showErrorKey('prismacut.error.format');
      return;
    }

    if (file.size > this.maxFileSize) {
      this.showErrorKey('prismacut.error.size');
      return;
    }

    this.latestFileName = file.name ? file.name.replace(/\.[^/.]+$/, '') : 'image';
    this.originalSizeLabel = this.formatBytes(file.size);

    if (this.originalObjectUrl) {
      URL.revokeObjectURL(this.originalObjectUrl);
    }
    this.originalObjectUrl = URL.createObjectURL(file);

    this.resetStatus();
    this.showResult = true;
    this.showActions = true;
    this.isProcessing = true;
    this.processedObjectUrl = null;

    await this.processImage(file);
  }

  async processImage(file: File): Promise<void> {
    try {
      const blob = await removeBackground(file, {
        progress: (_stage: string, current?: number, total?: number) => {
          if (current === undefined || total === undefined || Number.isNaN(total) || total === 0) {
            return;
          }
          const percent = Math.min(99, Math.round((current / total) * 100));
          this.statusText = `${this.translate.instant('prismacut.status.processing')} ${percent}%`;
        },
      });

      if (this.processedObjectUrl) {
        URL.revokeObjectURL(this.processedObjectUrl);
      }
      this.processedObjectUrl = URL.createObjectURL(blob);

      this.statusText = this.translate.instant('prismacut.status.ready');
      this.statusSuccess = true;
    } catch (error) {
      console.error('Erro ao remover fundo:', error);
      this.showErrorKey('prismacut.error.generic');
    } finally {
      this.isProcessing = false;
    }
  }

  downloadResult(): void {
    if (!this.processedObjectUrl) {
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = this.processedObjectUrl;
    anchor.download = `${this.latestFileName || 'image'}-no-bg.png`;
    document.body.append(anchor);
    anchor.click();
    requestAnimationFrame(() => anchor.remove());
  }

  clear(): void {
    this.revokeObjectUrls();
    this.resetView();
    if (this.fileInputRef) {
      this.fileInputRef.nativeElement.value = '';
    }
  }

  get canDownload(): boolean {
    return Boolean(this.processedObjectUrl) && !this.isProcessing && !this.statusError;
  }

  private showErrorKey(key: string): void {
    this.statusText = this.translate.instant(key);
    this.statusSuccess = false;
    this.statusError = true;
    this.isProcessing = false;
  }

  private resetStatus(): void {
    this.statusText = this.translate.instant('prismacut.status.processing');
    this.statusSuccess = false;
    this.statusError = false;
  }

  private resetView(): void {
    this.showResult = false;
    this.showActions = false;
    this.isProcessing = false;
    this.resetStatus();
    this.originalSizeLabel = '';
    this.latestFileName = 'image';
    this.processedObjectUrl = null;
    this.originalObjectUrl = null;
  }

  private revokeObjectUrls(): void {
    if (this.originalObjectUrl) {
      URL.revokeObjectURL(this.originalObjectUrl);
      this.originalObjectUrl = null;
    }
    if (this.processedObjectUrl) {
      URL.revokeObjectURL(this.processedObjectUrl);
      this.processedObjectUrl = null;
    }
  }

  private formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    const exponent = bytes === 0 ? 0 : Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, exponent);
    return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
  }

  private preventDefaults(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
  }
}


