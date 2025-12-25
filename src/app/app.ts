import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('BioChain Admin');
  
  constructor(private themeService: ThemeService) {
    // Theme service will auto-initialize via its constructor
  }

  ngOnInit(): void {
    // Ensure theme is applied on app initialization
  }
}
