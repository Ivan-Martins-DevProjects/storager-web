import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StockApiService } from '../../services/product-type-api.service';
import { Category, CategoryApiService } from '../../services/counting-api.service';
import { AuthService } from '../../services/auth.service';
import { emitErrorToast } from '../../components/error-toast/error-toast.events';
import { PaginationComponent } from '../../components/pagination/pagination';
import { HttpErrorResponse } from '@angular/common/http';
import { UnauthorizedContent } from '../../components/unauthorized-content/unauthorized-content';
import { CreateModal } from './create-modal/create-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { EmptyState } from '../../components/empty-state/empty-state';
import { CustomSelect, SelectOption } from '../../components/custom-select/custom-select';

export interface StockType {
  id: string;
  name: string;
  description: string;
  active: boolean;
  category_id?: string | null;
  category?: { id: string; name: string } | null;
  quantity?: number;
  created_at?: string;
  updated_at?: string;
}

@Component({
  selector: 'app-stock',
  imports: [
    FormsModule,
    PaginationComponent,
    UnauthorizedContent,
    CreateModal,
    SuccessModal,
    EmptyState,
    CustomSelect,
  ],
  templateUrl: './stock.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './stock.css',
})
export class Stock implements OnInit {
  private readonly api = inject(StockApiService);
  private readonly categoryApi = inject(CategoryApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected loading = signal(false);
  protected stockTypes = signal<StockType[]>([]);
  protected categories = signal<Category[]>([]);
  protected page = signal(1);
  protected totalPages = signal(1);

  protected readonly canDelete = computed(() => this.auth.hasRole('admin', 'stock-delete'));

  protected readonly showTutorialMock = computed(
    () => this.stockTypes().length === 0 && this.auth.isTutorialPending('stock'),
  );

  protected unauthorized = signal(false);

  // Filtros
  protected nameFilter = signal('');
  protected categoryFilter = signal('');
  protected sortOrder = signal<'asc' | 'desc'>('asc');

  protected readonly categoryOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Todas as categorias' },
    ...this.categories().map((category) => ({ value: category.id, label: category.name })),
  ]);

  protected readonly sortOptions: SelectOption[] = [
    { value: 'asc', label: 'A - Z' },
    { value: 'desc', label: 'Z - A' },
  ];

  protected formData = signal<StockType>({
    id: '',
    name: '',
    description: '',
    active: false,
    category_id: null,
  });

  // Registros filtrados e ordenados
  protected filteredStockTypes = computed(() => {
    const search = this.nameFilter().trim().toLowerCase();
    const order = this.sortOrder();

    return this.stockTypes()
      .filter((item) => item.name.toLowerCase().includes(search))
      .sort((a, b) => {
        const result = a.name.localeCompare(b.name, 'pt-BR');

        return order === 'asc' ? result : -result;
      });
  });

  successMessage = signal('');
  successTitle = signal('Operação realizada!');

  ngOnInit(): void {
    this.loadItems();
    this.loadCategories();
  }

  protected categoryName(categoryId: string | null | undefined): string {
    if (!categoryId) {
      return 'Sem categoria';
    }

    return (
      this.categories().find((category) => category.id === categoryId)?.name ?? 'Sem categoria'
    );
  }

  private loadCategories(): void {
    this.categoryApi.listAll().subscribe({
      next: (response) => this.categories.set(response.items),
      error: () => this.categories.set([]),
    });
  }

  openStockType(item: StockType): void {
    this.router.navigate(['/estoque', item.id], {
      state: { categoryName: item.name },
    });
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadItems();
  }

  protected onCategoryFilterChange(categoryId: string): void {
    this.categoryFilter.set(categoryId);
    this.page.set(1);
    this.loadItems();
  }

  protected onSortChange(value: string): void {
    this.sortOrder.set(value as 'asc' | 'desc');
  }

  loadItems(): void {
    this.loading.set(true);

    this.api.getAll(this.page(), 20, this.categoryFilter()).subscribe({
      next: (response) => {
        this.page.set(response.pagination.page);
        this.totalPages.set(response.pagination.pages);
        this.stockTypes.set(response.items);
        this.loading.set(false);
      },

      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 403) {
          this.unauthorized.set(true);
          return;
        }

        emitErrorToast(
          'Erro ao buscar itens no estoque',
          err.error?.message ?? 'Não foi possível carregar o estoque',
        );
      },
    });
  }

  protected editModal = viewChild<CreateModal>('editModal');

  setEditData(item: StockType): void {
    this.formData.set({
      id: item.id,
      name: item.name,
      description: item.description,
      active: item.active,
      category_id: item.category_id ?? null,
      quantity: item.quantity,
    });

    this.editModal()?.openModal();
  }

  closeSuccessModal() {
    this.loadItems();
    this.successTitle.set('');
    this.successMessage.set('');
  }

  protected createModal = viewChild<CreateModal>('createModal');

  protected deleteStockItem(item: StockType): void {
    const confirmed = window.confirm(
      `Excluir o item “${item.name}”? O histórico de movimentações será preservado.`,
    );

    if (!confirmed) {
      return;
    }

    this.api.deleteStockItem(item.id).subscribe({
      next: () => {
        this.successTitle.set('Item excluído');
        this.successMessage.set(`O item ${item.name} foi excluído do estoque.`);
      },
      error: (err: HttpErrorResponse) => {
        emitErrorToast(
          'Erro ao excluir item',
          err.error?.message ?? err.error?.error ?? 'Não foi possível excluir o item',
        );
      },
    });
  }

  openCreateStockItemModal(): void {
    this.createModal()?.openModal();
  }

  createStock(data: StockType): void {
    this.loading.set(true);

    const isEdit = Boolean(data.id);
    const request = isEdit
      ? this.api.updateStockItem(data.id, data)
      : this.api.createStockItem(data);

    request.subscribe({
      next: () => {
        this.loading.set(false);

        this.successTitle.set(
          isEdit
            ? `Item ${data.name} atualizado com sucesso`
            : `Item ${data.name} cadastrado com sucesso`,
        );
        this.successMessage.set(
          isEdit
            ? `O item ${data.name} foi atualizado com sucesso.`
            : `O item ${data.name} foi adicionado ao estoque com sucesso.`,
        );
      },

      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        emitErrorToast(
          isEdit ? 'Erro ao atualizar o item' : 'Erro ao realizar o cadastro do novo item',
          err.error?.message ?? err.error?.error ?? 'Não foi possível salvar o item',
        );
      },
    });
  }
}
