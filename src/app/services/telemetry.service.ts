import { Injectable } from '@angular/core';
import { PreferencesService } from './preferences.service';

interface TelemetryEvent {
  name: string;
  properties?: Record<string, unknown>;
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
export class TelemetryService {
  private readonly bufferKey = 'toolsphere:telemetry-buffer';
  private isFlushing = false;

  constructor(private readonly preferences: PreferencesService) {}

  track(name: string, properties?: Record<string, unknown>): void {
    if (!this.preferences.telemetryEnabled()) {
      return;
    }

    const event: TelemetryEvent = {
      name,
      properties,
      timestamp: Date.now(),
    };

    queueMicrotask(() => {
      try {
        this.appendToBuffer(event);
        // Placeholder for external integrations (e.g. analytics endpoint / beacon).
        // eslint-disable-next-line no-console
        console.info(`[telemetry] ${event.name}`, event.properties ?? {});
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('[telemetry] failed to persist event', error);
      }
    });
  }

  getBufferedEvents(): TelemetryEvent[] {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(this.bufferKey);
      if (!raw) {
        return [];
      }
      return JSON.parse(raw) as TelemetryEvent[];
    } catch {
      return [];
    }
  }

  clearBuffer(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem(this.bufferKey);
  }

  private appendToBuffer(event: TelemetryEvent): void {
    if (typeof window === 'undefined') {
      return;
    }
    const buffer = this.getBufferedEvents();
    buffer.push(event);
    // Keep the buffer trimmed (latest 100 events) to avoid unbounded growth.
    const trimmed = buffer.slice(-100);
    window.localStorage.setItem(this.bufferKey, JSON.stringify(trimmed));

    if (!this.isFlushing) {
      this.isFlushing = true;
      queueMicrotask(() => {
        this.isFlushing = false;
        // Hook for future flushing logic (e.g. sendBeacon).
      });
    }
  }
}

