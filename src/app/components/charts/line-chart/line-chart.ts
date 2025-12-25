import { Component, Input, OnInit, OnDestroy, OnChanges, SimpleChanges, ViewChild, ElementRef, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ThemeService } from '../../../services/theme.service';

Chart.register(...registerables);

@Component({
  selector: 'app-line-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <canvas #chartCanvas aria-label="Line chart" role="img"></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      height: 300px;
      width: 100%;
    }
  `]
})
export class LineChartComponent implements OnInit, OnDestroy, OnChanges {
  @Input() data: number[] = [];
  @Input() labels: string[] = [];
  @Input() label: string = 'Data';
  @Input() color: string = '#10b981';

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart: Chart | null = null;
  private themeService = inject(ThemeService);

  constructor() {
    // Subscribe to theme changes
    effect(() => {
      const theme = this.themeService.currentTheme();
      if (this.chart) {
        this.updateChartColors(theme);
      }
    });
  }

  ngOnInit(): void {
    this.createChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['data'] || changes['labels'] || changes['label'] || changes['color']) && this.chart) {
      this.updateChart();
    }
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  private createChart(): void {
    try {
      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) {
        console.error('Failed to get canvas context');
        return;
      }

      const isDark = this.themeService.currentTheme() === 'dark';
      const textColor = isDark ? '#ffffff' : '#1a1a1a';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

      const config: ChartConfiguration = {
        type: 'line',
        data: {
          labels: this.labels.length > 0 ? this.labels : this.generateLabels(),
          datasets: [{
            label: this.label,
            data: this.data.length > 0 ? this.data : this.generateMockData(),
            borderColor: this.color,
            backgroundColor: this.color + '20',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          elements: {
            point: {
              radius: 4,
              hoverRadius: 6,
              backgroundColor: this.color,
              borderColor: '#fff',
              borderWidth: 2
            }
          },
          plugins: {
            legend: {
              display: true,
              labels: {
                color: textColor,
                font: {
                  family: 'Roboto',
                  size: 12
                }
              }
            },
            tooltip: {
              backgroundColor: isDark ? 'rgba(17, 17, 17, 0.95)' : 'rgba(255, 255, 255, 0.95)',
              titleColor: textColor,
              bodyColor: textColor,
              borderColor: this.color,
              borderWidth: 1,
              padding: 12,
              titleFont: {
                family: 'Roboto',
                size: 12
              },
              bodyFont: {
                family: 'Roboto',
                size: 12
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: textColor,
                font: {
                  family: 'Roboto',
                  size: 11
                }
              },
              grid: {
                color: gridColor
              }
            },
            y: {
              ticks: {
                color: textColor,
                font: {
                  family: 'Roboto',
                  size: 11
                }
              },
              grid: {
                color: gridColor
              }
            }
          }
        }
      };

      this.chart = new Chart(ctx, config);
    } catch (error) {
      console.error('Error creating chart:', error);
    }
  }

  private updateChart(): void {
    if (!this.chart) {
      this.createChart();
      return;
    }

    try {
      // Update chart data
      this.chart.data.labels = this.labels.length > 0 ? this.labels : this.generateLabels();
      if (this.chart.data.datasets && this.chart.data.datasets.length > 0) {
        this.chart.data.datasets[0].data = this.data.length > 0 ? this.data : this.generateMockData();
        this.chart.data.datasets[0].label = this.label;
        this.chart.data.datasets[0].borderColor = this.color;
        this.chart.data.datasets[0].backgroundColor = this.color + '20';
        // Set point styles using elements.point
        if (this.chart.options.elements && this.chart.options.elements.point) {
          this.chart.options.elements.point.backgroundColor = this.color;
        }
      }

      // Update the chart
      this.chart.update();
    } catch (error) {
      console.error('Error updating chart:', error);
      // If update fails, recreate the chart
      if (this.chart) {
        this.chart.destroy();
        this.chart = null;
      }
      this.createChart();
    }
  }

  private updateChartColors(theme: 'light' | 'dark'): void {
    if (!this.chart) return;

    try {
      const isDark = theme === 'dark';
      const textColor = isDark ? '#ffffff' : '#1a1a1a';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

      this.chart.options.plugins!.legend!.labels!.color = textColor;
      this.chart.options.plugins!.tooltip!.backgroundColor = isDark ? 'rgba(17, 17, 17, 0.95)' : 'rgba(255, 255, 255, 0.95)';
      this.chart.options.plugins!.tooltip!.titleColor = textColor;
      this.chart.options.plugins!.tooltip!.bodyColor = textColor;
      this.chart.options.scales!['x']!.ticks!.color = textColor;
      this.chart.options.scales!['y']!.ticks!.color = textColor;
      this.chart.options.scales!['x']!.grid!.color = gridColor;
      this.chart.options.scales!['y']!.grid!.color = gridColor;

      this.chart.update();
    } catch (error) {
      console.error('Error updating chart colors:', error);
    }
  }

  private generateLabels(): string[] {
    const labels: string[] = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - (11 - i));
      labels.push(date.toLocaleDateString('en-US', { month: 'short' }));
    }
    return labels;
  }

  private generateMockData(): number[] {
    return Array.from({ length: 12 }, () => Math.floor(Math.random() * 1000) + 500);
  }
}
