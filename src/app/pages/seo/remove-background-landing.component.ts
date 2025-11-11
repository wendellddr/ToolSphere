import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, DOCUMENT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta, Title, DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  standalone: true,
  selector: 'app-remove-background-landing',
  imports: [CommonModule, RouterLink],
  templateUrl: './remove-background-landing.component.html',
  styleUrl: './remove-background-landing.component.scss'
})
export class RemoveBackgroundLandingComponent implements OnInit {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);

  readonly structuredData: SafeHtml;

  constructor() {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'ToolSphere PrismaCut',
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      description:
        'Free AI background remover that runs entirely in your browser. Upload, remove the background, and export as PNG.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      },
      url: 'https://toolsphere.example.com/learn/remove-background'
    };
    this.structuredData = this.sanitizer.bypassSecurityTrustHtml(JSON.stringify(jsonLd));
  }

  ngOnInit(): void {
    this.title.setTitle('Remove Background from Images Online | ToolSphere PrismaCut');
    this.meta.updateTag({
      name: 'description',
      content:
        'Remova fundos de fotos automaticamente usando IA no navegador. O PrismaCut entrega PNG transparente em segundos, sem fazer upload.'
    });
    this.meta.updateTag({ property: 'og:title', content: 'Remove Background from Images | ToolSphere' });
    this.meta.updateTag({
      property: 'og:description',
      content:
        'Carregue uma imagem e receba um PNG transparente instantaneamente. Todo o processo acontece localmente, protegendo sua privacidade.'
    });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:url', content: 'https://toolsphere.example.com/learn/remove-background' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({
      name: 'keywords',
      content:
        'remover fundo online, background remover, recorte automático, remove background png, toolsphere prismacut'
    });
    this.setCanonical('https://toolsphere.example.com/learn/remove-background');
  }

  private setCanonical(url: string): void {
    let link = this.document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}

