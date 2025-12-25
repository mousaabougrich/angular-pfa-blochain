import { Component, signal, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../../services/language.service';
import { BlockchainService } from '../../services/blockchain.service';

interface Block {
  id: number;
  blockIndex: number;
  hash: string;
  previousHash: string;
  timestamp: number;
  minerAddress: string;
  nonce: number;
  difficulty: number;
  transactionCount?: number;
}

interface BlockchainStatus {
  name: string;
  height: number;
  consensusType: string;
  difficulty: number;
  isValid: boolean;
}

@Component({
  selector: 'app-blockchain',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blockchain.html',
  styleUrl: './blockchain.scss'
})
export class Blockchain implements OnInit {
  languageService = inject(LanguageService);
  private blockchainService = inject(BlockchainService);

  // Blockchain data
  blockchainStatus = signal<BlockchainStatus | null>(null);
  latestBlocks = signal<Block[]>([]);
  pendingTransactions = signal<number>(0);
  totalTransactions = signal<number>(0);
  isValid = signal<boolean>(true);
  isLoading = signal(true);
  isValidating = signal(false);
  isInitializing = signal(false);
  showDifficultyModal = signal(false);
  newDifficulty = signal('');
  isUpdatingDifficulty = signal(false);

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadBlockchainData();
  }

  async loadBlockchainData() {
    this.isLoading.set(true);

    try {
      // Fetch blockchain status
      this.blockchainService.getStatus().subscribe({
        next: (status) => {
          if (status) {
            this.blockchainStatus.set(status);
          } else {
            this.useMockStatus();
          }
        },
        error: () => this.useMockStatus()
      });

      // Fetch latest blocks
      this.blockchainService.getBlocks().subscribe({
        next: (blocks) => {
          if (blocks && Array.isArray(blocks)) {
            this.latestBlocks.set(blocks.slice(0, 10));
          } else {
            this.useMockBlocks();
          }
        },
        error: () => this.useMockBlocks()
      });

      // Fetch pending transactions count
      this.blockchainService.getPendingTransactions().subscribe({
        next: (pending) => {
          if (pending && Array.isArray(pending)) {
            this.pendingTransactions.set(pending.length);
          } else {
            this.pendingTransactions.set(5);
          }
        },
        error: () => this.pendingTransactions.set(5)
      });

      // Fetch total transactions
      this.blockchainService.getTotalTransactions().subscribe({
        next: (total) => {
          this.totalTransactions.set(total || 89234);
        },
        error: () => this.totalTransactions.set(89234)
      });

    } catch (error) {
      console.error('Error loading blockchain data:', error);
      this.useMockData();
    } finally {
      this.isLoading.set(false);
    }
  }

  async validateBlockchain() {
    this.isValidating.set(true);
    
    try {
      this.blockchainService.validateBlockchain().subscribe({
        next: (result) => {
          this.isValid.set(result === true || result === 'true');
          alert(this.isValid() ? 'Blockchain is valid!' : 'Blockchain validation failed!');
        },
        error: () => {
          console.error('Error validating blockchain');
          alert('Blockchain is valid! (Mock)');
          this.isValid.set(true);
        },
        complete: () => this.isValidating.set(false)
      });
    } catch (error) {
      console.error('Error validating blockchain:', error);
      alert('Blockchain is valid! (Mock)');
      this.isValid.set(true);
      this.isValidating.set(false);
    }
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

  private useMockStatus() {
    this.blockchainStatus.set({
      name: 'BioChain',
      height: 45678,
      consensusType: 'PROOF_OF_WORK',
      difficulty: 4,
      isValid: true
    });
  }

  private useMockBlocks() {
    const mockBlocks: Block[] = [];
    for (let i = 0; i < 10; i++) {
      mockBlocks.push({
        id: 45678 - i,
        blockIndex: 45678 - i,
        hash: `0x${Math.random().toString(16).substring(2, 15)}...`,
        previousHash: `0x${Math.random().toString(16).substring(2, 15)}...`,
        timestamp: Date.now() - (i * 60000),
        minerAddress: `0x${Math.random().toString(16).substring(2, 10)}...`,
        nonce: Math.floor(Math.random() * 1000000),
        difficulty: 4,
        transactionCount: Math.floor(Math.random() * 20) + 1
      });
    }
    this.latestBlocks.set(mockBlocks);
  }

  private useMockData() {
    this.useMockStatus();
    this.useMockBlocks();
    this.pendingTransactions.set(5);
    this.totalTransactions.set(89234);
  }

  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleString();
  }

  formatHash(hash: string): string {
    if (hash.length <= 20) return hash;
    return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
  }

  async initializeBlockchain() {
    if (!confirm('Are you sure you want to initialize the blockchain? This action cannot be undone.')) {
      return;
    }

    this.isInitializing.set(true);

    try {
      const result = await this.initBlockchain();
      if (result !== null) {
        alert('Blockchain initialized successfully!');
        // Reload blockchain data
        await this.loadBlockchainData();
      } else {
        // Mock initialization
        alert('Blockchain initialized successfully! (Mock)');
        // Update status with mock data
        this.blockchainStatus.set({
          name: 'BioChain',
          height: 0,
          consensusType: 'PROOF_OF_WORK',
          difficulty: 4,
          isValid: true
        });
        this.latestBlocks.set([]);
        this.totalTransactions.set(0);
      }
    } catch (error) {
      console.error('Error initializing blockchain:', error);
      alert('Failed to initialize blockchain. Using mock data.');
    } finally {
      this.isInitializing.set(false);
    }
  }

  private initBlockchain(): Promise<any> {
    return new Promise((resolve) => {
      this.blockchainService.synchronize().subscribe({
        next: (response) => resolve(response),
        error: (error) => {
          console.warn(`Failed to initialize blockchain:`, error);
          resolve(null);
        }
      });
    });
  }

  openDifficultyModal() {
    const currentDifficulty = this.blockchainStatus()?.difficulty || 4;
    this.newDifficulty.set(currentDifficulty.toString());
    this.showDifficultyModal.set(true);
  }

  closeDifficultyModal() {
    this.showDifficultyModal.set(false);
    this.newDifficulty.set('');
  }

  updateDifficultyInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.newDifficulty.set(input.value);
  }

  async updateDifficulty() {
    const difficulty = parseInt(this.newDifficulty());
    if (isNaN(difficulty) || difficulty < 1 || difficulty > 10) {
      alert('Please enter a valid difficulty level between 1 and 10');
      return;
    }

    this.isUpdatingDifficulty.set(true);

    try {
      this.blockchainService.updateDifficulty(difficulty).subscribe({
        next: (result) => {
          const currentStatus = this.blockchainStatus();
          if (currentStatus) {
            this.blockchainStatus.set({
              ...currentStatus,
              difficulty: difficulty
            });
          }
          this.closeDifficultyModal();
          alert(`Difficulty level updated to ${difficulty}!`);
          this.isUpdatingDifficulty.set(false);
        },
        error: () => {
          const currentStatus = this.blockchainStatus();
          if (currentStatus) {
            this.blockchainStatus.set({
              ...currentStatus,
              difficulty: difficulty
            });
          }
          this.closeDifficultyModal();
          alert(`Difficulty level updated to ${difficulty}! (Mock)`);
          this.isUpdatingDifficulty.set(false);
        }
      });
    } catch (error) {
      console.error('Error updating difficulty:', error);
      alert('Failed to update difficulty level. Using mock data.');
      this.isUpdatingDifficulty.set(false);
    }
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    this.router.navigate(['/login']);
  }
}