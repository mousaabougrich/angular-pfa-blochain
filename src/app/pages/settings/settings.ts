import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService, Theme } from '../../services/theme.service';
import { LanguageService, Language } from '../../services/language.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  private router = inject(Router);
  private themeService = inject(ThemeService);
  private languageService = inject(LanguageService);

  // Expose services to template
  themeService_ = this.themeService;
  languageService_ = this.languageService;
  
  isSaving = false;
  showSuccessMessage = false;

  ngOnInit() {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
  }

  onThemeChange(theme: Theme) {
    this.themeService.setTheme(theme);
  }

  onLanguageChange(language: Language) {
    this.languageService.setLanguage(language);
  }

  saveSettings() {
    this.isSaving = true;
    
    // Settings are saved automatically via signals, just show success message
    setTimeout(() => {
      this.isSaving = false;
      this.showSuccessMessage = true;
      setTimeout(() => {
        this.showSuccessMessage = false;
      }, 3000);
    }, 500);
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    this.router.navigate(['/login']);
  }
}

