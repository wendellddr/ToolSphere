import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToolId } from '../../shared/models/tool.model';

export type LanguageCode = 'en' | 'pt-BR' | 'es';

interface LanguageState {
  current: LanguageCode;
}

const STORAGE_KEY = 'toolsphere:language';
const DEFAULT_LANGUAGE: LanguageCode = 'en';

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'pt-BR', label: 'Português' },
  { code: 'es', label: 'Español' }
];

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);

  private readonly state = signal<LanguageState>({
    current: this.restoreLanguage()
  });

  readonly current = computed(() => this.state().current);
  readonly languages = LANGUAGES;

  constructor() {
    this.translate.addLangs(LANGUAGES.map((lang) => lang.code));
    this.translate.setDefaultLang(DEFAULT_LANGUAGE);
    this.translate.use(this.state().current);
  }

  setLanguage(language: LanguageCode): void {
    if (!LANGUAGES.some((lang) => lang.code === language)) {
      return;
    }
    this.state.set({ current: language });
    this.translate.use(language);
    this.persistLanguage(language);
  }

  translateToolId(toolId: ToolId): string {
    switch (toolId) {
      case 'prismacut':
        return this.translate.instant('tools.prismacut.title');
      case 'format-switch':
        return this.translate.instant('tools.formatSwitch.title');
      case 'youtube-extractor':
        return this.translate.instant('tools.youtubeExtractor.title');
      default:
        return toolId;
    }
  }

  private restoreLanguage(): LanguageCode {
    if (typeof window === 'undefined') {
      return DEFAULT_LANGUAGE;
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      return stored && LANGUAGES.some((lang) => lang.code === stored) ? stored : DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  }

  private persistLanguage(language: LanguageCode): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage issues
    }
  }
}

