import { Component, signal } from '@angular/core';
import { RouterOutlet, ActivatedRoute, RouterLink, RouterLinkActive  } from '@angular/router';
import { Highlight } from './shared/directives/highlight';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Highlight],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('World of Angular Signals');
}
