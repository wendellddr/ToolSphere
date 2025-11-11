import { Component, inject } from '@angular/core';
import { LanguageService, LanguageCode } from './language.service';

@Component({
  selector: 'app-language-selector',
  standalone: true,
  templateUrl: './language-selector.component.html',
  styleUrl: './language-selector.component.scss'
})
export class LanguageSelectorComponent {
  private readonly languageService = inject(LanguageService);

  languages = this.languageService.languages;
  current = this.languageService.current;

  setLanguage(code: LanguageCode): void {
    this.languageService.setLanguage(code);
  }
}

