import { Injectable, computed, signal } from '@angular/core';
import { TargetFormat, ToolId } from '../shared/models/tool.model';

interface PreferencesState {
  lastTool: ToolId;
  outputFormat: TargetFormat;
  outputQuality: number;
  telemetryEnabled: boolean;
}

const DEFAULT_STATE: PreferencesState = {
  lastTool: 'prismacut',
  outputFormat: 'image/jpeg',
  outputQuality: 0.9,
  telemetryEnabled: true,
};

@Injectable({
  providedIn: 'root',
})
export class PreferencesService {
  private readonly storageKey = 'toolsphere:preferences';
  private readonly state = signal<PreferencesState>(this.loadState());

  readonly lastTool = computed(() => this.state().lastTool);
  readonly outputFormat = computed(() => this.state().outputFormat);
  readonly outputQuality = computed(() => this.state().outputQuality);
  readonly telemetryEnabled = computed(() => this.state().telemetryEnabled);

  setLastTool(toolId: ToolId): void {
    this.patch({ lastTool: toolId });
  }

  setOutputFormat(format: TargetFormat): void {
    this.patch({ outputFormat: format });
  }

  setOutputQuality(quality: number): void {
    const safeQuality = Math.min(Math.max(quality, 0.1), 1);
    this.patch({ outputQuality: safeQuality });
  }

  setTelemetryEnabled(enabled: boolean): void {
    this.patch({ telemetryEnabled: enabled });
  }

  private patch(partial: Partial<PreferencesState>): void {
    this.state.update((current) => {
      const next = { ...current, ...partial };
      this.persistState(next);
      return next;
    });
  }

  private loadState(): PreferencesState {
    if (typeof window === 'undefined') {
      return structuredClone(DEFAULT_STATE);
    }
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) {
        return structuredClone(DEFAULT_STATE);
      }
      const parsed = JSON.parse(raw) as Partial<PreferencesState>;
      return {
        ...DEFAULT_STATE,
        ...parsed,
        outputQuality:
          typeof parsed.outputQuality === 'number'
            ? Math.min(Math.max(parsed.outputQuality, 0.1), 1)
            : DEFAULT_STATE.outputQuality,
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  private persistState(state: PreferencesState): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch {
      // ignore persistence issues (private mode, quota exceeded, etc.)
    }
  }
}

