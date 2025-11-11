import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/hub/tools-hub.component').then((m) => m.ToolsHubComponent),
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'learn',
    children: [
      {
        path: 'image-converter',
        loadComponent: () =>
          import('./pages/seo/image-converter-landing.component').then((m) => m.ImageConverterLandingComponent),
      },
      {
        path: 'remove-background',
        loadComponent: () =>
          import('./pages/seo/remove-background-landing.component').then((m) => m.RemoveBackgroundLandingComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: '/learn/image-converter' }
    ]
  },
  {
    path: 'tools',
    children: [
      {
        path: 'prismacut',
        loadComponent: () => import('./features/prismacut/prismacut.component').then((m) => m.PrismacutComponent),
      },
      {
        path: 'format-switch',
        loadComponent: () =>
          import('./features/image-converter/image-converter.component').then((m) => m.ImageConverterComponent),
      },
      {
        path: 'youtube-extractor',
        loadComponent: () =>
          import('./features/youtube-extractor/youtube-extractor.component').then((m) => m.YoutubeExtractorComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'prismacut' },
    ],
  },
  { path: '**', redirectTo: '' },
];
