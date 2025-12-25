import { Component, signal, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../../services/language.service';

interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface Wallet {
  id: number;
  address: string;
  userId: number;
  walletName: string;
  balance: number;
  publicKey: string;
  isActive: boolean;
  createdAt?: string;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users implements OnInit {
  private apiUrl = 'http://localhost:8088/api';
  languageService = inject(LanguageService);

  // Data signals
  users = signal<User[]>([]);
  wallets = signal<Wallet[]>([]);
  selectedUser = signal<User | null>(null);
  selectedUserWallets = signal<Wallet[]>([]);
  
  // Stats signals
  totalUsers = signal(0);
  activeUsers = signal(0);
  totalWallets = signal(0);
  totalBalance = signal(0);
  
  // UI state
  isLoading = signal(true);
  isLoadingWallets = signal(false);
  showUserDetails = signal(false);
  showBalanceModal = signal(false);
  showExportModal = signal(false);
  selectedWallet = signal<Wallet | null>(null);
  newBalance = signal('');
  isUpdatingBalance = signal(false);
  isTogglingUser = signal<number | null>(null);
  
  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadUsersData();
  }

  async loadUsersData() {
    this.isLoading.set(true);

    try {
      // Fetch users
      const usersData = await this.fetchData(`${this.apiUrl}/users`);
      if (usersData && Array.isArray(usersData)) {
        this.users.set(usersData);
        this.totalUsers.set(usersData.length);
        this.activeUsers.set(usersData.filter(u => u.isActive).length);
      } else {
        this.useMockUsers();
      }

      // Fetch total balance
      const balance = await this.fetchData(`${this.apiUrl}/wallets/total-balance`);
      this.totalBalance.set(balance || 1547823.45);

      // Count wallets from users
      let walletCount = 0;
      for (const user of this.users()) {
        const userWallets = await this.fetchData(`${this.apiUrl}/wallets/user/${user.id}`);
        if (userWallets && Array.isArray(userWallets)) {
          walletCount += userWallets.length;
        }
      }
      this.totalWallets.set(walletCount || 2891);

    } catch (error) {
      console.error('Error loading users data:', error);
      this.useMockUsers();
    } finally {
      this.isLoading.set(false);
    }
  }

  async viewUserDetails(user: User) {
    this.selectedUser.set(user);
    this.showUserDetails.set(true);
    this.isLoadingWallets.set(true);

    try {
      const wallets = await this.fetchData(`${this.apiUrl}/wallets/user/${user.id}`);
      if (wallets && Array.isArray(wallets)) {
        this.selectedUserWallets.set(wallets);
      } else {
        this.useMockWallets(user.id);
      }
    } catch (error) {
      console.error('Error loading user wallets:', error);
      this.useMockWallets(user.id);
    } finally {
      this.isLoadingWallets.set(false);
    }
  }

  closeUserDetails() {
    this.showUserDetails.set(false);
    this.selectedUser.set(null);
    this.selectedUserWallets.set([]);
  }

  private fetchData(url: string): Promise<any> {
    return new Promise((resolve) => {
      this.http.get(url).subscribe({
        next: (response) => resolve(response),
        error: (error) => {
          console.warn(`Failed to fetch ${url}:`, error);
          resolve(null);
        }
      });
    });
  }

  private useMockUsers() {
    const mockUsers: User[] = [
      {
        id: 1,
        username: 'john_doe',
        email: 'john@example.com',
        fullName: 'John Doe',
        phoneNumber: '+212600000001',
        isActive: true,
        createdAt: '2024-01-15T10:30:00'
      },
      {
        id: 2,
        username: 'sarah_smith',
        email: 'sarah@example.com',
        fullName: 'Sarah Smith',
        phoneNumber: '+212600000002',
        isActive: true,
        createdAt: '2024-02-20T14:15:00'
      },
      {
        id: 3,
        username: 'ahmed_ben',
        email: 'ahmed@example.com',
        fullName: 'Ahmed Ben Ali',
        phoneNumber: '+212600000003',
        isActive: true,
        createdAt: '2024-03-10T09:45:00'
      },
      {
        id: 4,
        username: 'fatima_el',
        email: 'fatima@example.com',
        fullName: 'Fatima El Amrani',
        phoneNumber: '+212600000004',
        isActive: false,
        createdAt: '2024-03-25T16:20:00'
      },
      {
        id: 5,
        username: 'mohammed_id',
        email: 'mohammed@example.com',
        fullName: 'Mohammed Idrissi',
        phoneNumber: '+212600000005',
        isActive: true,
        createdAt: '2024-04-05T11:00:00'
      }
    ];
    
    this.users.set(mockUsers);
    this.totalUsers.set(mockUsers.length);
    this.activeUsers.set(mockUsers.filter(u => u.isActive).length);
    this.totalBalance.set(1547823.45);
    this.totalWallets.set(12);
  }

  private useMockWallets(userId: number) {
    const mockWallets: Wallet[] = [
      {
        id: userId * 10 + 1,
        address: `0x${Math.random().toString(16).substring(2, 42)}`,
        userId: userId,
        walletName: 'Main Wallet',
        balance: Math.random() * 50000,
        publicKey: `pk_${Math.random().toString(36).substring(2, 15)}`,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: userId * 10 + 2,
        address: `0x${Math.random().toString(16).substring(2, 42)}`,
        userId: userId,
        walletName: 'Savings Wallet',
        balance: Math.random() * 30000,
        publicKey: `pk_${Math.random().toString(36).substring(2, 15)}`,
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ];
    
    this.selectedUserWallets.set(mockWallets);
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatAddress(address: string): string {
    if (address.length <= 20) return address;
    return `${address.substring(0, 10)}...${address.substring(address.length - 8)}`;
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

  async toggleUserStatus(user: User) {
    if (this.isTogglingUser() === user.id) return;
    
    this.isTogglingUser.set(user.id);
    const newStatus = !user.isActive;
    
    try {
      const result = await this.updateUserStatus(user.id, newStatus);
      if (result !== null) {
        // Update user in the list
        const updatedUsers = this.users().map(u => 
          u.id === user.id ? { ...u, isActive: newStatus } : u
        );
        this.users.set(updatedUsers);
        this.activeUsers.set(updatedUsers.filter(u => u.isActive).length);
        
        // Update selected user if it's the same one
        if (this.selectedUser()?.id === user.id) {
          this.selectedUser.set({ ...user, isActive: newStatus });
        }
      } else {
        // Use mock update
        const updatedUsers = this.users().map(u => 
          u.id === user.id ? { ...u, isActive: newStatus } : u
        );
        this.users.set(updatedUsers);
        this.activeUsers.set(updatedUsers.filter(u => u.isActive).length);
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      alert('Failed to update user status. Using mock data.');
    } finally {
      this.isTogglingUser.set(null);
    }
  }

  private updateUserStatus(userId: number, isActive: boolean): Promise<any> {
    return new Promise((resolve) => {
      this.http.put(`${this.apiUrl}/users/${userId}/status`, { isActive }).subscribe({
        next: (response) => resolve(response),
        error: (error) => {
          console.warn(`Failed to update user status:`, error);
          resolve(null);
        }
      });
    });
  }

  openBalanceModal(wallet: Wallet) {
    this.selectedWallet.set(wallet);
    this.newBalance.set(wallet.balance.toString());
    this.showBalanceModal.set(true);
  }

  closeBalanceModal() {
    this.showBalanceModal.set(false);
    this.selectedWallet.set(null);
    this.newBalance.set('');
  }

  updateBalanceInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.newBalance.set(input.value);
  }

  async updateWalletBalance() {
    const wallet = this.selectedWallet();
    if (!wallet || !this.newBalance().trim()) {
      alert('Please enter a valid balance');
      return;
    }

    const balance = parseFloat(this.newBalance());
    if (isNaN(balance) || balance < 0) {
      alert('Please enter a valid positive number');
      return;
    }

    this.isUpdatingBalance.set(true);

    try {
      const result = await this.updateBalance(wallet.id, balance);
      if (result !== null) {
        // Update wallet in the list
        const updatedWallets = this.selectedUserWallets().map(w => 
          w.id === wallet.id ? { ...w, balance } : w
        );
        this.selectedUserWallets.set(updatedWallets);
        this.closeBalanceModal();
        alert('Wallet balance updated successfully!');
      } else {
        // Use mock update
        const updatedWallets = this.selectedUserWallets().map(w => 
          w.id === wallet.id ? { ...w, balance } : w
        );
        this.selectedUserWallets.set(updatedWallets);
        this.closeBalanceModal();
        alert('Wallet balance updated successfully! (Mock)');
      }
    } catch (error) {
      console.error('Error updating wallet balance:', error);
      alert('Failed to update wallet balance. Using mock data.');
    } finally {
      this.isUpdatingBalance.set(false);
    }
  }

  private updateBalance(walletId: number, balance: number): Promise<any> {
    return new Promise((resolve) => {
      this.http.put(`${this.apiUrl}/wallets/${walletId}/balance`, { balance }).subscribe({
        next: (response) => resolve(response),
        error: (error) => {
          console.warn(`Failed to update wallet balance:`, error);
          resolve(null);
        }
      });
    });
  }

  exportWalletDetails() {
    const wallets = this.selectedUserWallets();
    if (wallets.length === 0) {
      alert('No wallets to export');
      return;
    }

    const exportData = {
      exportDate: new Date().toISOString(),
      user: {
        id: this.selectedUser()?.id,
        username: this.selectedUser()?.username,
        email: this.selectedUser()?.email,
        fullName: this.selectedUser()?.fullName
      },
      wallets: wallets.map(w => ({
        id: w.id,
        address: w.address,
        walletName: w.walletName,
        balance: w.balance,
        publicKey: w.publicKey,
        isActive: w.isActive,
        createdAt: w.createdAt
      }))
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wallets_${this.selectedUser()?.username}_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importWalletDetails(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.wallets && Array.isArray(data.wallets)) {
          // Validate and update wallets
          const importedWallets: Wallet[] = data.wallets.map((w: any) => ({
            id: w.id || Math.floor(Math.random() * 10000),
            address: w.address || `0x${Math.random().toString(16).substring(2, 42)}`,
            userId: this.selectedUser()?.id || 0,
            walletName: w.walletName || 'Imported Wallet',
            balance: w.balance || 0,
            publicKey: w.publicKey || `pk_${Math.random().toString(36).substring(2, 15)}`,
            isActive: w.isActive !== undefined ? w.isActive : true,
            createdAt: w.createdAt || new Date().toISOString()
          }));

          // Update wallets (mock - in real scenario, you'd send to API)
          this.selectedUserWallets.set(importedWallets);
          alert(`Successfully imported ${importedWallets.length} wallet(s)! (Mock)`);
        } else {
          alert('Invalid wallet data format');
        }
      } catch (error) {
        console.error('Error importing wallets:', error);
        alert('Failed to import wallet data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    input.value = ''; // Reset input
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    this.router.navigate(['/login']);
  }
}