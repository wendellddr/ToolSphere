import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, DOCUMENT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta, Title, DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  standalone: true,
  selector: 'app-image-converter-landing',
  imports: [CommonModule, RouterLink],
  templateUrl: './image-converter-landing.component.html',
  styleUrl: './image-converter-landing.component.scss'
})
export class ImageConverterLandingComponent implements OnInit {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);

  readonly structuredData: SafeHtml;

  constructor() {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'ToolSphere Format Switch',
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      description:
        'Free online image converter. Convert PNG, JPG, and WebP in bulk with quality control directly in your browser.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      },
      url: 'https://toolsphere.example.com/learn/image-converter'
    };
    this.structuredData = this.sanitizer.bypassSecurityTrustHtml(JSON.stringify(jsonLd));
  }

  ngOnInit(): void {
    this.title.setTitle('Image Converter Online | ToolSphere Format Switch');
    this.meta.updateTag({
      name: 'description',
      content:
        'Converta PNG, JPG e WebP em segundos. O Format Switch roda 100% no navegador, preserva qualidade e suporta lote sem enviar arquivos.'
    });
    this.meta.updateTag({ property: 'og:title', content: 'Image Converter Online | ToolSphere' });
    this.meta.updateTag({
      property: 'og:description',
      content:
        'Converta imagens entre PNG, JPG e WebP direto no navegador. Controle de qualidade, conversão em lote e nenhum upload necessário.'
    });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:url', content: 'https://toolsphere.example.com/learn/image-converter' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({
      name: 'keywords',
      content:
        'image converter online, converter png para jpg, converter jpg para webp, compressão de imagem, format switch, toolsphere'
    });
    this.setCanonical('https://toolsphere.example.com/learn/image-converter');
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

