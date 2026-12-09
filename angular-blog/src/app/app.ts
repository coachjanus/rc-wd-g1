// src/app/app.ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopProgressBarComponent } from './shared/components/top-progress-bar/top-progress-bar';
import { NavbarComponent } from './shared/components/navbar/navbar/navbar';
// import { Highlight } from './shared/directives/highlight';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopProgressBarComponent, NavbarComponent], // Підключення директив
  // imports: [RouterOutlet, RouterLink, RouterLinkActive, Highlight], // Підключення директив

  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('World of Angular');
}


