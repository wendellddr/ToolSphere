import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, DOCUMENT } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LogoComponent } from '../../layout/logo/logo.component';
import { LanguageSelectorComponent } from '../../core/i18n/language-selector.component';
import { TelemetryService } from '../../services/telemetry.service';
import { ToolId } from '../../shared/models/tool.model';
import { Meta, Title } from '@angular/platform-browser';


interface ToolEntry {
  id: ToolId;
  titleKey: string;
  descriptionKey: string;
  route: string[];
  icon: string;
  guideRoute?: string[];
}

@Component({
  standalone: true,
  selector: 'app-tools-hub',
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule, LogoComponent, LanguageSelectorComponent],
  templateUrl: './tools-hub.component.html',
  styleUrl: './tools-hub.component.scss'
})
export class ToolsHubComponent implements OnInit {
  private readonly telemetry = inject(TelemetryService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  readonly tools: ToolEntry[] = [
    {
      id: 'prismacut',
      titleKey: 'tools.prismacut.title',
      descriptionKey: 'tools.prismacut.description',
      route: ['/tools', 'prismacut'],
      icon: '🪄',
      guideRoute: ['/learn', 'remove-background']
    },
    {
      id: 'format-switch',
      titleKey: 'tools.formatSwitch.title',
      descriptionKey: 'tools.formatSwitch.description',
      route: ['/tools', 'format-switch'],
      icon: '🔄',
      guideRoute: ['/learn', 'image-converter']
    },
    {
      id: 'youtube-extractor',
      titleKey: 'tools.youtubeExtractor.title',
      descriptionKey: 'tools.youtubeExtractor.description',
      route: ['/tools', 'youtube-extractor'],
      icon: '📥',
    }
  ];

  ngOnInit(): void {
    this.title.setTitle('ToolSphere | Instant AI tools in your browser');
    this.meta.updateTag({
      name: 'description',
      content:
        'ToolSphere reúne ferramentas gratuitas como PrismaCut e Format Switch. Converta imagens, remova fundos e trabalhe com IA no seu navegador.'
    });
    this.meta.updateTag({ property: 'og:title', content: 'ToolSphere | AI tools, no upload required' });
    this.meta.updateTag({
      property: 'og:description',
      content:
        'Remova fundos, converta imagens e descubra novas utilidades — tudo rodando offline, direto no navegador.'
    });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.setCanonical('https://toolsphere.example.com/');

    this.telemetry.track('hub_view', {});
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}

