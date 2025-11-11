import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TelemetryService } from '../../services/telemetry.service';

interface HighlightItem {
  icon: string;
  titleKey: string;
  descriptionKey: string;
}

interface RoadmapItem {
  phaseKey: string;
  copyKey: string;
}

@Component({
  standalone: true,
  selector: 'app-about',
  imports: [CommonModule, RouterLink, TranslateModule],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent implements OnInit {
  private readonly telemetry = inject(TelemetryService);

  readonly highlights: HighlightItem[] = [
    { icon: '🛡️', titleKey: 'about.highlights.0.title', descriptionKey: 'about.highlights.0.description' },
    { icon: '🧩', titleKey: 'about.highlights.1.title', descriptionKey: 'about.highlights.1.description' },
    { icon: '🗺️', titleKey: 'about.highlights.2.title', descriptionKey: 'about.highlights.2.description' },
  ];

  readonly roadmapSteps: RoadmapItem[] = [
    { phaseKey: 'about.roadmap.phases.0.phase', copyKey: 'about.roadmap.phases.0.copy' },
    { phaseKey: 'about.roadmap.phases.1.phase', copyKey: 'about.roadmap.phases.1.copy' },
    { phaseKey: 'about.roadmap.phases.2.phase', copyKey: 'about.roadmap.phases.2.copy' },
  ];

  ngOnInit(): void {
    this.telemetry.track('about_view');
  }
}

