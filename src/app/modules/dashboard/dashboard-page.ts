import {
  Component,
  computed,
  inject,
  signal,
  ViewChild,
  ElementRef,
  AfterViewInit,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { DashboardApiService, type DashboardData } from '../../services/product-type-api.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './dashboard-page.css',
})
export class DashboardPage implements AfterViewInit {
  private readonly api = inject(DashboardApiService);

  @ViewChild('lineCanvas') lineCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;
  private lineChart?: Chart;
  private pieChart?: Chart;

  protected readonly data = signal<DashboardData | null>(null);
  protected readonly loading = signal(true);

  readonly totalItems = computed(() => this.data()?.total_items ?? 0);
  readonly totalUnits = computed(() => this.data()?.total_units ?? 0);
  readonly totalCategories = computed(() => this.data()?.total_categories ?? 0);
  readonly outOfStock = computed(() => this.data()?.out_of_stock ?? 0);
  readonly activeProcesses = computed(() => this.data()?.active_processes ?? 0);
  readonly recentMovements = computed(() => this.data()?.recent_movements ?? []);

  protected formatDate(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }

    const date = new Date(`${value.slice(0, 10)}T12:00:00`);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }

  private readonly monthlyData = computed(() => this.data()?.monthly_data ?? []);
  private readonly pieData = computed(() => this.data()?.pie_data ?? { entries: 0, exits: 0 });

  constructor() {
    this.api.get().subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    effect(() => {
      this.monthlyData();
      this.pieData();
      this.renderCharts();
    });
  }

  ngAfterViewInit(): void {
    this.renderCharts();
  }

  private renderCharts(): void {
    if (!this.lineCanvas?.nativeElement || !this.pieCanvas?.nativeElement) return;
    const md = this.monthlyData();
    const pd = this.pieData();
    this.lineChart?.destroy();
    this.pieChart?.destroy();

    this.lineChart = new Chart(this.lineCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: md.map((m) => m.label),
        datasets: [
          {
            label: 'Entradas',
            data: md.map((m) => m.entries),
            borderColor: '#2d8b57',
            backgroundColor: 'rgba(45,139,87,0.08)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#2d8b57',
          },
          {
            label: 'Saídas',
            data: md.map((m) => m.exits),
            borderColor: '#c4704b',
            backgroundColor: 'rgba(196,112,75,0.08)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#c4704b',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { usePointStyle: true, padding: 16, font: { size: 12 }, color: '#5c7a6b' },
          },
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#e4e1da' }, ticks: { color: '#8fa69a' } },
          x: { grid: { display: false }, ticks: { color: '#8fa69a' } },
        },
      },
    });

    this.pieChart = new Chart(this.pieCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Entradas', 'Saídas'],
        datasets: [
          { data: [pd.entries, pd.exits], backgroundColor: ['#2d8b57', '#c4704b'], borderWidth: 0 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, padding: 16, font: { size: 12 }, color: '#5c7a6b' },
          },
        },
        cutout: '65%',
      },
    });
  }
}
