import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { PaginationComponent } from '../../../components/pagination/pagination';
import { EmptyState } from '../../../components/empty-state/empty-state';
import { SuccessModal } from '../../../components/success-modal/success-modal';
import { UnauthorizedContent } from '../../../components/unauthorized-content/unauthorized-content';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import { CreateModal } from '../../stock/create-modal/create-modal';
import { StockType } from '../../stock/stock';
import { Category, CategoryApiService } from '../../../services/counting-api.service';
import { AuthService } from '../../../services/auth.service';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-categories-page',
  imports: [PaginationComponent, EmptyState, SuccessModal, UnauthorizedContent, CreateModal],
  templateUrl: './categories-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './categories-page.css',
})
export class CategoriesPage implements OnInit {
  private readonly api = inject(CategoryApiService);
  private readonly auth = inject(AuthService);

  protected readonly canCreate = computed(() => this.auth.hasRole('admin', 'category-create'));
  protected readonly canUpdate = computed(() => this.auth.hasRole('admin', 'category-update'));
  protected readonly canDelete = computed(() => this.auth.hasRole('admin', 'category-delete'));

  protected readonly showTutorialMock = computed(
    () => this.categories().length === 0 && this.auth.isTutorialPending('categories'),
  );

  protected readonly loading = signal(false);
  protected readonly unauthorized = signal(false);
  protected readonly categories = signal<Category[]>([]);
  protected readonly page = signal(1);
  protected readonly totalPages = signal(1);
  protected readonly nameFilter = signal('');

  protected readonly formData = signal<StockType>({
    id: '',
    name: '',
    description: '',
    active: true,
  });

  protected readonly successTitle = signal('');
  protected readonly successMessage = signal('');

  protected readonly filteredCategories = computed(() => {
    const term = this.nameFilter().trim().toLocaleLowerCase('pt-BR');

    if (!term) {
      return this.categories();
    }

    return this.categories().filter((category) =>
      category.name.toLocaleLowerCase('pt-BR').includes(term),
    );
  });

  protected readonly createModal = viewChild<CreateModal>('createModal');
  protected readonly editModal = viewChild<CreateModal>('editModal');

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);

    this.api.list(this.page(), PAGE_SIZE).subscribe({
      next: (response) => {
        this.page.set(response.pagination.page);
        this.totalPages.set(response.pagination.pages || 1);
        this.categories.set(response.items);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 403) {
          this.unauthorized.set(true);
          return;
        }

        emitErrorToast(
          'Erro ao buscar categorias',
          err.error?.message ?? err.error?.error ?? 'Não foi possível carregar as categorias',
        );
      },
    });
  }

  protected changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected openCreateModal(): void {
    this.createModal()?.openModal();
  }

  protected openEditModal(category: Category): void {
    this.formData.set({
      id: category.id,
      name: category.name,
      description: category.description,
      active: category.active,
    });
    this.editModal()?.openModal();
  }

  protected submit(data: StockType): void {
    const isEdit = Boolean(data.id);
    const payload = {
      name: data.name,
      description: data.description,
      active: data.active,
    };

    const request = isEdit ? this.api.update(data.id, payload) : this.api.create(payload);

    request.subscribe({
      next: () => {
        this.successTitle.set(
          isEdit ? `Categoria ${data.name} atualizada` : `Categoria ${data.name} criada`,
        );
        this.successMessage.set(
          isEdit
            ? `A categoria ${data.name} foi atualizada com sucesso.`
            : `A categoria ${data.name} foi criada com sucesso.`,
        );
      },
      error: (err: HttpErrorResponse) => {
        emitErrorToast(
          isEdit ? 'Erro ao atualizar categoria' : 'Erro ao criar categoria',
          err.error?.message ?? err.error?.error ?? 'Não foi possível salvar a categoria',
        );
      },
    });
  }

  protected remove(category: Category): void {
    const confirmed = window.confirm(
      `Excluir a categoria “${category.name}”? Essa ação não pode ser desfeita.`,
    );

    if (!confirmed) {
      return;
    }

    this.api.remove(category.id).subscribe({
      next: () => {
        this.successTitle.set('Categoria excluída');
        this.successMessage.set(`A categoria ${category.name} foi excluída com sucesso.`);
      },
      error: (err: HttpErrorResponse) => {
        emitErrorToast(
          'Erro ao excluir categoria',
          err.error?.message ?? err.error?.error ?? 'Não foi possível excluir a categoria',
        );
      },
    });
  }

  protected closeSuccessModal(): void {
    this.successTitle.set('');
    this.successMessage.set('');
    this.load();
  }
}
