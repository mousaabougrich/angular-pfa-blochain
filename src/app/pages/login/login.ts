import { Component, signal, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ThemeToggle } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ThemeToggle],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  username = signal('');
  password = signal('');
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);
  showPassword = signal(false);

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const flash = this.authService.consumeFlashSuccessMessage();
    if (flash) {
      this.successMessage.set(flash);
    }
  }

  togglePasswordVisibility() {
    this.showPassword.set(!this.showPassword());
  }

  onLogin() {
    this.errorMessage.set('');
    this.successMessage.set('');

    const username = this.username().trim();
    const password = this.password().trim();

    if (!username && !password) {
      this.errorMessage.set('Please fill in all fields');
      return;
    }

    if (!username) {
      this.errorMessage.set('Username is required');
      return;
    }

    if (!password) {
      this.errorMessage.set('Password is required');
      return;
    }

    this.isLoading.set(true);

    this.authService.login({
      username,
      password: this.password()
    }).subscribe({
      next: () => {
        this.authService.setFlashSuccessMessage('Login successful');
        // Redirect to dashboard on successful login
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        if (error.status === 400) {
          this.errorMessage.set('Invalid request. Please check your credentials.');
        } else {
          this.errorMessage.set('Invalid username or password');
        }
      }
    });
  }

  updateUsername(event: Event) {
    const input = event.target as HTMLInputElement;
    this.username.set(input.value);
  }

  updatePassword(event: Event) {
    const input = event.target as HTMLInputElement;
    this.password.set(input.value);
  }
}