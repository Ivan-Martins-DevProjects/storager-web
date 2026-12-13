import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CustomSelect, SelectOption } from '../../../components/custom-select/custom-select';
import { PaginationComponent } from '../../../components/pagination/pagination';
import { UnauthorizedContent } from '../../../components/unauthorized-content/unauthorized-content';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import {
  CountingApiService,
  CountingStockItem,
  MovementDirection,
  StockMovement,
} from '../../../services/counting-api.service';

type SortOrder = 'created-desc' | 'created-asc' | 'quantity-desc' | 'quantity-asc';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-stock-detail',
  imports: [FormsModule, RouterLink, PaginationComponent, CustomSelect, UnauthorizedContent],
  templateUrl: './stock-detail.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './stock-detail.css',
})
export class StockDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CountingApiService);

  private readonly stockItemId = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly item = signal<CountingStockItem | null>(null);
  protected readonly movements = signal<StockMovement[]>([]);
  protected readonly loading = signal(false);
  protected readonly unauthorized = signal(false);

  protected readonly page = signal(1);
  protected readonly totalPages = signal(1);
  protected readonly totalMovements = signal(0);

  protected readonly dateFrom = signal('');
  protected readonly dateTo = signal('');
  protected readonly sort = signal<SortOrder>('created-desc');

  protected readonly sortOptions: SelectOption[] = [
    { value: 'created-desc', label: 'Mais recente' },
    { value: 'created-asc', label: 'Mais antiga' },
    { value: 'quantity-desc', label: 'Maior quantidade' },
    { value: 'quantity-asc', label: 'Menor quantidade' },
  ];

  protected readonly currentPage = computed(() => Math.min(this.page(), this.totalPages()));

  protected readonly sortedMovements = computed(() => {
    const order = this.sort();
    const movements = [...this.movements()];

    return movements.sort((a, b) => {
      switch (order) {
        case 'created-asc':
          return a.created_at.localeCompare(b.created_at);
        case 'quantity-desc':
          return b.quantity - a.quantity;
        case 'quantity-asc':
          return a.quantity - b.quantity;
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
  });

  protected readonly lastMovementDate = computed(() => this.movements()[0]?.date ?? null);

  ngOnInit(): void {
    if (!this.stockItemId) {
      emitErrorToast('ID inválido', 'O ID fornecido para esse item é inválido');
      return;
    }

    this.load();
  }

  protected load(): void {
    this.loading.set(true);

    this.api
      .getStockItemDetail(this.stockItemId, this.page(), PAGE_SIZE, this.dateFrom(), this.dateTo())
      .subscribe({
        next: (response) => {
          this.item.set(response.item);
          this.movements.set(response.movements);
          this.page.set(response.pagination.page);
          this.totalPages.set(Math.max(1, response.pagination.pages));
          this.totalMovements.set(response.pagination.total);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);

          if (err.status === 403) {
            this.unauthorized.set(true);
            return;
          }

          emitErrorToast(
            'Erro ao buscar item no estoque',
            err.error?.message ?? err.error?.error ?? 'Não foi possível carregar o item',
          );
        },
      });
  }

  protected changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected applyFilters(): void {
    this.page.set(1);
    this.load();
  }

  protected clearFilters(): void {
    this.dateFrom.set('');
    this.dateTo.set('');
    this.page.set(1);
    this.load();
  }

  protected updateSort(value: string): void {
    this.sort.set(value as SortOrder);
  }

  protected sourceLabel(movement: StockMovement): string {
    return movement.source === 'process'
      ? movement.process_name || 'Processo de contagem'
      : 'Inserção individual';
  }

  protected sourceIcon(movement: StockMovement): string {
    return movement.source === 'process' ? 'fact_check' : 'playlist_add';
  }

  protected directionLabel(direction: MovementDirection): string {
    return direction === 'exit' ? 'Saída' : 'Entrada';
  }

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
}
