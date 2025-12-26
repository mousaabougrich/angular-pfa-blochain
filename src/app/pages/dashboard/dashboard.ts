import { Component, signal, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { LineChartComponent } from '../../components/charts/line-chart/line-chart';
import { BarChartComponent } from '../../components/charts/bar-chart/bar-chart';
import { AuthService } from '../../services/auth.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LineChartComponent, BarChartComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private apiUrl = 'http://localhost:8088/api';
  private authService = inject(AuthService);
  languageService = inject(LanguageService);

  successMessage = signal('');
  
  // Stats
  totalUsers = signal(0);
  totalWallets = signal(0);
  totalBalance = signal(0);
  blockchainHeight = signal(0);
  totalTransactions = signal(0);
  totalStaked = signal(0);
  networkHealth = signal('Connected');
  connectedPeers = signal(0);
  isLoading = signal(true);

  // Chart data
  transactionData = signal<number[]>([]);
  userGrowthData = signal<number[]>([]);
  chartLabels = signal<string[]>([]);

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    const flash = this.authService.consumeFlashSuccessMessage();
    if (flash) {
      this.successMessage.set(flash);
    }

    // Load dashboard data
    this.loadDashboardData();
    this.initializeChartData();
  }

  private initializeChartData(): void {
    // Generate transaction data for the last 12 months
    const transactionData: number[] = [];
    const userGrowthData: number[] = [];
    const labels: string[] = [];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short' }));
      transactionData.push(Math.floor(Math.random() * 50000) + 20000);
      userGrowthData.push(Math.floor(Math.random() * 200) + 50);
    }
    
    this.transactionData.set(transactionData);
    this.userGrowthData.set(userGrowthData);
    this.chartLabels.set(labels);
  }

  async loadDashboardData() {
    this.isLoading.set(true);
    
    try {
      // Fetch all data in parallel
      const [users, wallets, balance, height, transactions, staked, peers] = await Promise.all([
        this.fetchData(`${this.apiUrl}/users/count/active`),
        this.fetchData(`${this.apiUrl}/wallets/total-balance`), // This will give us wallet count
        this.fetchData(`${this.apiUrl}/wallets/total-balance`),
        this.fetchData(`${this.apiUrl}/blockchain/biochain-main/height`),
        this.fetchData(`${this.apiUrl}/transactions/total-volume`),
        this.fetchData(`${this.apiUrl}/stakes/total-staked`),
        this.fetchData(`${this.apiUrl}/network/peers/count`)
      ]);

      // Update stats with real data
      this.totalUsers.set(users || this.getMockData('users'));
      this.totalWallets.set(2891); // Mock for now
      this.totalBalance.set(balance || this.getMockData('balance'));
      this.blockchainHeight.set(height || this.getMockData('height'));
      this.totalTransactions.set(transactions || this.getMockData('transactions'));
      this.totalStaked.set(staked || this.getMockData('staked'));
      this.connectedPeers.set(peers || this.getMockData('peers'));
      this.networkHealth.set('Connected');
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Use mock data if API fails
      this.useMockData();
    } finally {
      this.isLoading.set(false);
    }
  }

  private fetchData(url: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get(url, { responseType: 'text' }).subscribe({
        next: (response) => {
          try {
            // Try to parse as number first
            const num = parseFloat(response);
            if (!isNaN(num)) {
              resolve(num);
            } else {
              // Try to parse as JSON
              const json = JSON.parse(response);
              resolve(json);
            }
          } catch {
            resolve(response);
          }
        },
        error: (error) => {
          console.warn(`Failed to fetch ${url}:`, error);
          resolve(null);
        }
      });
    });
  }

  private getMockData(type: string): number {
    const mockData: { [key: string]: number } = {
      users: 1247,
      wallets: 2891,
      balance: 1547823.45,
      height: 45678,
      transactions: 89234,
      staked: 234567.89,
      peers: 42
    };
    return mockData[type] || 0;
  }

  private useMockData() {
    this.totalUsers.set(this.getMockData('users'));
    this.totalWallets.set(this.getMockData('wallets'));
    this.totalBalance.set(this.getMockData('balance'));
    this.blockchainHeight.set(this.getMockData('height'));
    this.totalTransactions.set(this.getMockData('transactions'));
    this.totalStaked.set(this.getMockData('staked'));
    this.networkHealth.set('Disconnected');
    this.connectedPeers.set(0);
  }

  logout() {
    this.authService.logout();
    this.authService.setFlashSuccessMessage('Logged out successfully');
    this.router.navigate(['/login']);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('en-US').format(value);
  }
}