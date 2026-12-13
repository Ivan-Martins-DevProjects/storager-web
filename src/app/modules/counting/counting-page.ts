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
import { Router } from '@angular/router';
import { PaginationComponent } from '../../components/pagination/pagination';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { CustomSelect, SelectOption } from '../../components/custom-select/custom-select';
import { emitErrorToast } from '../../components/error-toast/error-toast.events';
import { AuthService } from '../../services/auth.service';
import {
  Category,
  CategoryApiService,
  CountingApiService,
  CountingItem,
  CountingItemPayload,
  CountingProcess,
  CountingStockItem,
  FinalizedCountingItem,
  IndividualEntry,
  MovementDirection,
} from '../../services/counting-api.service';

const PAGE_SIZE = 10;

interface PendingNewItem {
  itemName: string;
  categoryId: string;
  direction: MovementDirection;
  quantity: number;
  date: string;
}

function isoDate(date: Date): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);

  return localDate.toISOString().slice(0, 10);
}

function todayIso(): string {
  return isoDate(new Date());
}

@Component({
  selector: 'app-counting-page',
  imports: [FormsModule, PaginationComponent, SuccessModal, CustomSelect],
  templateUrl: './counting-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './counting-page.css',
})
export class CountingPage implements OnInit {
  private readonly api = inject(CountingApiService);
  private readonly categoryApi = inject(CategoryApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly categories = signal<Category[]>([]);
  protected readonly activeCategories = computed(() =>
    this.categories().filter((category) => category.active),
  );

  protected readonly categorySelectOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Sem categoria' },
    ...this.activeCategories().map((category) => ({ value: category.id, label: category.name })),
  ]);

  protected readonly directionOptions: SelectOption[] = [
    { value: 'entry', label: 'Entrada' },
    { value: 'exit', label: 'Saída' },
  ];

  protected readonly activeTab = signal<'active' | 'history'>('active');

  // ── Processos em andamento ─────────────────────
  protected readonly activeProcesses = signal<CountingProcess[]>([]);
  protected readonly activeProcessesPage = signal(1);
  protected readonly activeProcessesTotalPages = signal(1);
  protected readonly activeProcessesTotal = signal(0);
  protected readonly activeProcessesCurrentPage = computed(() =>
    Math.min(this.activeProcessesPage(), this.activeProcessesTotalPages()),
  );
  protected readonly paginatedActiveProcesses = computed(() => this.activeProcesses());

  // ── Histórico ──────────────────────────────────
  protected readonly historyTab = signal<'entries' | 'finalized' | 'cancelled'>('entries');

  protected readonly entryStartDate = signal('');
  protected readonly entryEndDate = signal('');
  protected readonly entryItemFilter = signal('');
  protected readonly entryCategoryFilter = signal('');
  protected readonly entryDirectionFilter = signal('');
  protected readonly entryUserFilter = signal('');

  protected readonly finalizedStartDate = signal('');
  protected readonly finalizedEndDate = signal('');
  protected readonly finalizedItemFilter = signal('');
  protected readonly finalizedCategoryFilter = signal('');
  protected readonly finalizedProcessFilter = signal('');
  protected readonly finalizedDirectionFilter = signal('');
  protected readonly finalizedUserFilter = signal('');

  protected readonly historyCategoryOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Todas as categorias' },
    ...this.categories().map((category) => ({ value: category.id, label: category.name })),
  ]);

  protected readonly historyDirectionOptions: SelectOption[] = [
    { value: '', label: 'Todas' },
    { value: 'entry', label: 'Entrada' },
    { value: 'exit', label: 'Saída' },
  ];

  protected readonly finalizedItems = signal<FinalizedCountingItem[]>([]);
  protected readonly finalizedItemsPage = signal(1);
  protected readonly finalizedItemsTotalPages = signal(1);
  protected readonly finalizedItemsTotal = signal(0);
  protected readonly finalizedItemsCurrentPage = computed(() =>
    Math.min(this.finalizedItemsPage(), this.finalizedItemsTotalPages()),
  );
  protected readonly paginatedFinalizedItems = computed(() => this.finalizedItems());

  protected readonly cancelledProcesses = signal<CountingProcess[]>([]);
  protected readonly cancelledProcessesPage = signal(1);
  protected readonly cancelledProcessesTotalPages = signal(1);
  protected readonly cancelledProcessesTotal = signal(0);
  protected readonly cancelledProcessesCurrentPage = computed(() =>
    Math.min(this.cancelledProcessesPage(), this.cancelledProcessesTotalPages()),
  );
  protected readonly paginatedCancelledProcesses = computed(() => this.cancelledProcesses());

  protected readonly entries = signal<IndividualEntry[]>([]);
  protected readonly entriesPage = signal(1);
  protected readonly entriesTotalPages = signal(1);
  protected readonly entriesTotal = signal(0);
  protected readonly entriesTotalQuantity = signal(0);
  protected readonly entriesCurrentPage = computed(() =>
    Math.min(this.entriesPage(), this.entriesTotalPages()),
  );
  protected readonly paginatedEntries = computed(() => this.entries());

  // ── Modais e formulários ───────────────────────
  protected readonly entryModalOpen = signal(false);
  protected readonly processModalOpen = signal(false);
  protected readonly itemSearchOpen = signal(false);
  protected readonly pendingNewItem = signal<PendingNewItem | null>(null);
  protected readonly processToFinalize = signal<CountingProcess | null>(null);
  protected readonly processDetails = signal<CountingProcess | null>(null);
  protected readonly activeProcessId = signal<string | null>(null);
  protected readonly processCountFeedback = signal('');
  protected readonly processDetailsPage = signal(1);
  protected readonly editingProcess = signal<CountingProcess | null>(null);

  protected readonly stockItemsForSelection = signal<CountingStockItem[]>([]);
  protected readonly selectedStockItemId = signal<string | null>(null);

  protected readonly activeProcess = computed(() => {
    const processId = this.activeProcessId();

    if (!processId) {
      return null;
    }

    return this.activeProcesses().find((process) => process.id === processId) ?? null;
  });

  protected readonly processDetailsTotalPages = computed(() =>
    Math.max(1, Math.ceil((this.processDetails()?.items.length ?? 0) / PAGE_SIZE)),
  );
  protected readonly processDetailsCurrentPage = computed(() =>
    Math.min(this.processDetailsPage(), this.processDetailsTotalPages()),
  );
  protected readonly paginatedProcessDetailsItems = computed(() => {
    const items = [...(this.processDetails()?.items ?? [])].sort((a, b) =>
      b.counted_at.localeCompare(a.counted_at),
    );
    const page = this.processDetailsCurrentPage();

    return items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  });

  protected readonly successTitle = signal('');
  protected readonly successMessage = signal('');

  protected readonly canDelete = computed(() => this.auth.hasRole('admin', 'counting-admin'));

  protected readonly canCreate = computed(() => this.auth.hasRole('admin', 'counting-create'));

  protected readonly canUpdate = computed(() => this.auth.hasRole('admin', 'counting-update'));

  protected readonly currentUserName = computed(() => this.auth.user()?.name ?? 'Você');

  protected entryForm = {
    itemName: '',
    categoryId: '',
    direction: 'entry' as MovementDirection,
    quantity: 1,
    date: todayIso(),
  };

  protected entryErrors = {
    itemName: '',
    quantity: '',
    date: '',
  };

  protected processForm = {
    name: '',
    description: '',
    startDate: todayIso(),
    direction: 'entry' as MovementDirection,
  };

  protected processErrors = {
    name: '',
    startDate: '',
  };

  ngOnInit(): void {
    const url = this.router.url;

    if (url.startsWith('/historico') || url.includes('tab=history')) {
      this.activeTab.set('history');
    }

    this.loadCategories();
    this.loadActiveProcesses();
    this.loadHistory();
  }

  // ── Abas ────────────────────────────────────────
  protected selectTab(tab: 'active' | 'history'): void {
    this.activeTab.set(tab);

    if (tab === 'history') {
      this.loadHistory();
    }
  }

  protected onTabKeydown(event: KeyboardEvent, tab: 'active' | 'history'): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    event.preventDefault();

    const nextTab = tab === 'active' ? 'history' : 'active';

    this.selectTab(nextTab);
    document.getElementById(`counting-tab-${nextTab}`)?.focus();
  }

  // ── Carregamentos ──────────────────────────────
  private loadCategories(): void {
    this.categoryApi.listAll().subscribe({
      next: (response) => {
        this.categories.set(response.items);
      },
      error: () => this.categories.set([]),
    });
  }

  protected loadActiveProcesses(): void {
    this.api
      .listProcesses({
        page: this.activeProcessesPage(),
        page_size: PAGE_SIZE,
        status: 'active',
      })
      .subscribe({
        next: (response) => {
          this.activeProcesses.set(response.items);
          this.activeProcessesPage.set(response.pagination.page);
          this.activeProcessesTotalPages.set(Math.max(1, response.pagination.pages));
          this.activeProcessesTotal.set(response.pagination.total);
        },
        error: (err: HttpErrorResponse) => this.handleError('Erro ao carregar processos', err),
      });
  }

  protected loadHistory(): void {
    this.loadFinalizedItems();
    this.loadIndividualEntries();
    this.loadCancelledProcesses();
  }

  private loadFinalizedItems(): void {
    this.api
      .listFinalizedItems(
        this.finalizedItemsPage(),
        PAGE_SIZE,
        this.finalizedStartDate(),
        this.finalizedEndDate(),
        {
          itemName: this.finalizedItemFilter(),
          categoryId: this.finalizedCategoryFilter(),
          direction: this.finalizedDirectionFilter(),
          userName: this.finalizedUserFilter(),
          processName: this.finalizedProcessFilter(),
        },
      )
      .subscribe({
        next: (response) => {
          this.finalizedItems.set(response.items);
          this.finalizedItemsPage.set(response.pagination.page);
          this.finalizedItemsTotalPages.set(Math.max(1, response.pagination.pages));
          this.finalizedItemsTotal.set(response.pagination.total);
        },
        error: (err: HttpErrorResponse) => this.handleError('Erro ao carregar histórico', err),
      });
  }

  private loadIndividualEntries(): void {
    this.api
      .listEntries(this.entriesPage(), PAGE_SIZE, this.entryStartDate(), this.entryEndDate(), {
        itemName: this.entryItemFilter(),
        categoryId: this.entryCategoryFilter(),
        direction: this.entryDirectionFilter(),
        userName: this.entryUserFilter(),
      })
      .subscribe({
        next: (response) => {
          this.entries.set(response.items);
          this.entriesPage.set(response.pagination.page);
          this.entriesTotalPages.set(Math.max(1, response.pagination.pages));
          this.entriesTotal.set(response.pagination.total);
          this.entriesTotalQuantity.set(response.total_quantity ?? 0);
        },
        error: (err: HttpErrorResponse) => this.handleError('Erro ao carregar inserções', err),
      });
  }

  private loadCancelledProcesses(): void {
    this.api
      .listProcesses({
        page: this.cancelledProcessesPage(),
        page_size: PAGE_SIZE,
        status: 'cancelled',
      })
      .subscribe({
        next: (response) => {
          this.cancelledProcesses.set(response.items);
          this.cancelledProcessesPage.set(response.pagination.page);
          this.cancelledProcessesTotalPages.set(Math.max(1, response.pagination.pages));
          this.cancelledProcessesTotal.set(response.pagination.total);
        },
        error: () => this.cancelledProcesses.set([]),
      });
  }

  protected selectHistoryTab(tab: 'entries' | 'finalized' | 'cancelled'): void {
    this.historyTab.set(tab);
  }

  protected onHistoryTabKeydown(
    event: KeyboardEvent,
    tab: 'entries' | 'finalized' | 'cancelled',
  ): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    event.preventDefault();

    const tabs: Array<'entries' | 'finalized' | 'cancelled'> = [
      'entries',
      'finalized',
      'cancelled',
    ];
    const currentIndex = tabs.indexOf(tab);
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const nextTab = tabs[(currentIndex + offset + tabs.length) % tabs.length];

    this.historyTab.set(nextTab);
    document.getElementById(`history-tab-${nextTab}`)?.focus();
  }

  protected applyEntryFilters(): void {
    this.entriesPage.set(1);
    this.loadIndividualEntries();
  }

  protected clearEntryFilters(): void {
    this.entryStartDate.set('');
    this.entryEndDate.set('');
    this.entryItemFilter.set('');
    this.entryCategoryFilter.set('');
    this.entryDirectionFilter.set('');
    this.entryUserFilter.set('');
    this.applyEntryFilters();
  }

  protected applyFinalizedFilters(): void {
    this.finalizedItemsPage.set(1);
    this.loadFinalizedItems();
  }

  protected clearFinalizedFilters(): void {
    this.finalizedStartDate.set('');
    this.finalizedEndDate.set('');
    this.finalizedItemFilter.set('');
    this.finalizedCategoryFilter.set('');
    this.finalizedProcessFilter.set('');
    this.finalizedDirectionFilter.set('');
    this.finalizedUserFilter.set('');
    this.applyFinalizedFilters();
  }

  protected changeActiveProcessesPage(page: number): void {
    this.activeProcessesPage.set(page);
    this.loadActiveProcesses();
  }

  protected changeFinalizedItemsPage(page: number): void {
    this.finalizedItemsPage.set(page);
    this.loadFinalizedItems();
  }

  protected changeEntriesPage(page: number): void {
    this.entriesPage.set(page);
    this.loadIndividualEntries();
  }

  protected changeCancelledProcessesPage(page: number): void {
    this.cancelledProcessesPage.set(page);
    this.loadCancelledProcesses();
  }

  protected changeProcessDetailsPage(page: number): void {
    this.processDetailsPage.set(page);
  }

  // ── Modal de contagem / inserção ───────────────
  protected openEntryModal(): void {
    this.activeProcessId.set(null);
    this.processCountFeedback.set('');
    this.resetEntryForm(this.entryForm.categoryId, 'entry');
    this.pendingNewItem.set(null);
    this.entryModalOpen.set(true);
    this.loadStockItems(this.entryForm.categoryId);
  }

  protected openProcessCounting(process: CountingProcess): void {
    if (process.status !== 'active') {
      return;
    }

    this.activeProcessId.set(process.id);
    this.processCountFeedback.set('');
    this.resetEntryForm(this.entryForm.categoryId, process.direction);
    this.pendingNewItem.set(null);
    this.entryModalOpen.set(true);
    this.loadStockItems(this.entryForm.categoryId);
  }

  protected closeEntryModal(): void {
    this.itemSearchOpen.set(false);
    this.processCountFeedback.set('');
    this.activeProcessId.set(null);
    this.entryModalOpen.set(false);
  }

  protected onEntryCategoryChange(categoryId: string): void {
    this.entryForm.categoryId = categoryId;
    this.entryForm.itemName = '';
    this.itemSearchOpen.set(false);
    this.selectedStockItemId.set(null);
    this.processCountFeedback.set('');
    this.loadStockItems(categoryId);
  }

  protected onEntryDirectionChange(value: string): void {
    this.entryForm.direction = value as MovementDirection;
  }

  protected onProcessDirectionChange(value: string): void {
    this.processForm.direction = value as MovementDirection;
  }

  private loadStockItems(categoryId: string): void {
    this.api.listStockItems(1, 50, categoryId, '').subscribe({
      next: (response) => this.stockItemsForSelection.set(response.items),
      error: () => this.stockItemsForSelection.set([]),
    });
  }

  protected onItemInput(): void {
    this.processCountFeedback.set('');
    this.selectedStockItemId.set(null);
    this.itemSearchOpen.set(true);
  }

  protected openItemSearch(): void {
    this.itemSearchOpen.set(true);
  }

  protected closeItemSearch(): void {
    this.itemSearchOpen.set(false);
  }

  protected filteredItems(): CountingStockItem[] {
    const term = this.entryForm.itemName.trim().toLocaleLowerCase('pt-BR');

    return this.stockItemsForSelection()
      .filter((item) => !term || item.name.toLocaleLowerCase('pt-BR').includes(term))
      .slice(0, 6);
  }

  protected selectItem(item: CountingStockItem): void {
    this.entryForm.itemName = item.name;
    this.selectedStockItemId.set(item.id);
    this.itemSearchOpen.set(false);
  }

  protected submitEntry(): void {
    this.entryErrors = {
      itemName: '',
      quantity: '',
      date: '',
    };

    const itemName = this.entryForm.itemName.trim();
    const quantity = Number(this.entryForm.quantity);
    const process = this.activeProcess();

    let valid = true;

    if (!itemName) {
      this.entryErrors.itemName = 'Informe o nome do item.';
      valid = false;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      this.entryErrors.quantity = 'A quantidade deve ser um número inteiro maior que zero.';
      valid = false;
    }

    if (!process && !this.entryForm.date) {
      this.entryErrors.date = 'Informe a data da inserção.';
      valid = false;
    }

    if (!valid) {
      return;
    }

    const existingItem = this.stockItemsForSelection().find(
      (item) => item.name.toLocaleLowerCase('pt-BR') === itemName.toLocaleLowerCase('pt-BR'),
    );

    const stockItemId = this.selectedStockItemId() ?? existingItem?.id ?? null;

    if (!stockItemId) {
      this.itemSearchOpen.set(false);
      this.pendingNewItem.set({
        itemName,
        categoryId: this.entryForm.categoryId,
        direction: this.entryForm.direction,
        quantity,
        date: this.entryForm.date,
      });
      return;
    }

    this.sendCountingEntry({
      stock_item_id: stockItemId,
      direction: this.entryForm.direction,
      quantity,
      date: this.entryForm.date,
    });
  }

  protected confirmNewItem(): void {
    const pending = this.pendingNewItem();

    if (!pending) {
      return;
    }

    this.pendingNewItem.set(null);

    this.sendCountingEntry({
      item_name: pending.itemName,
      category_id: pending.categoryId,
      direction: pending.direction,
      quantity: pending.quantity,
      date: pending.date,
    });
  }

  protected cancelNewItem(): void {
    this.pendingNewItem.set(null);
  }

  private sendCountingEntry(payload: CountingItemPayload): void {
    const process = this.activeProcess();

    if (process) {
      this.api.addProcessItem(process.id, payload).subscribe({
        next: () => {
          this.processCountFeedback.set('Item adicionado ao processo.');
          this.resetEntryForm(this.entryForm.categoryId, process.direction);
          this.loadActiveProcesses();
          this.loadStockItems(this.entryForm.categoryId);
        },
        error: (err: HttpErrorResponse) => this.handleError('Erro ao adicionar item', err),
      });

      return;
    }

    this.api.createEntry(payload).subscribe({
      next: () => {
        this.activeTab.set('history');
        this.entriesPage.set(1);
        this.loadIndividualEntries();
        this.closeEntryModal();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao registrar inserção', err),
    });
  }

  // ── Processos ──────────────────────────────────
  protected openProcessModal(): void {
    this.editingProcess.set(null);
    this.processForm = {
      name: '',
      description: '',
      startDate: todayIso(),
      direction: 'entry',
    };
    this.processErrors = {
      name: '',
      startDate: '',
    };
    this.processModalOpen.set(true);
  }

  protected openEditProcess(process: CountingProcess): void {
    if (process.status !== 'active') {
      return;
    }

    this.editingProcess.set(process);
    this.processForm = {
      name: process.name,
      description: process.description,
      startDate: (process.start_date ?? process.created_at).slice(0, 10),
      direction: process.direction,
    };
    this.processErrors = {
      name: '',
      startDate: '',
    };
    this.processModalOpen.set(true);
  }

  protected closeProcessModal(): void {
    this.processModalOpen.set(false);
    this.editingProcess.set(null);
  }

  protected submitProcess(): void {
    this.processErrors = {
      name: '',
      startDate: '',
    };

    const name = this.processForm.name.trim();
    const description = this.processForm.description.trim();
    const editing = this.editingProcess();

    let valid = true;

    if (!name) {
      this.processErrors.name = 'Informe o nome do processo.';
      valid = false;
    }

    if (!this.processForm.startDate) {
      this.processErrors.startDate = 'Informe a data de início.';
      valid = false;
    }

    if (!valid) {
      return;
    }

    const payload = {
      name,
      description,
      start_date: this.processForm.startDate,
      direction: this.processForm.direction,
    };

    const request = editing
      ? this.api.updateProcess(editing.id, payload)
      : this.api.createProcess(payload);

    request.subscribe({
      next: () => {
        this.successTitle.set(editing ? 'Processo atualizado' : 'Processo de contagem criado');
        this.successMessage.set(
          editing
            ? `O processo ${name} foi atualizado com sucesso.`
            : `O processo ${name} está em andamento. Clique nele para iniciar a contagem.`,
        );

        this.closeProcessModal();
        this.activeTab.set('active');
        this.activeProcessesPage.set(1);
        this.loadActiveProcesses();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao salvar processo', err),
    });
  }

  protected cancelProcess(process: CountingProcess): void {
    const confirmed = window.confirm(
      `Cancelar o processo “${process.name}”? O processo permanecerá no histórico com status cancelado.`,
    );

    if (!confirmed) {
      return;
    }

    this.api.cancelProcess(process.id).subscribe({
      next: () => {
        this.successTitle.set('Processo cancelado');
        this.successMessage.set(
          `O processo ${process.name} foi cancelado. Os itens não foram adicionados ao estoque.`,
        );
        this.loadActiveProcesses();
        this.loadHistory();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao cancelar processo', err),
    });
  }

  protected deleteProcess(process: CountingProcess): void {
    if (!this.canDelete()) {
      emitErrorToast(
        'Permissão insuficiente',
        'Apenas o admin geral ou o admin do módulo podem excluir uma contagem.',
      );
      return;
    }

    const confirmed = window.confirm(
      `Excluir definitivamente o processo “${process.name}”? O histórico de itens finalizados não será apagado.`,
    );

    if (!confirmed) {
      return;
    }

    this.api.deleteProcess(process.id).subscribe({
      next: () => {
        this.successTitle.set('Processo excluído');
        this.successMessage.set(`O processo ${process.name} foi excluído.`);
        this.loadActiveProcesses();
        this.loadHistory();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao excluir processo', err),
    });
  }

  protected openFinalizeProcess(process: CountingProcess): void {
    if (process.status !== 'active' || this.processTotal(process) === 0) {
      return;
    }

    this.processToFinalize.set(process);
  }

  protected cancelFinalizeProcess(): void {
    this.processToFinalize.set(null);
  }

  protected confirmFinalizeProcess(): void {
    const process = this.processToFinalize();

    if (!process) {
      return;
    }

    const total = this.processTotal(process);

    this.api.finalizeProcess(process.id).subscribe({
      next: () => {
        this.processToFinalize.set(null);
        this.activeProcessesPage.set(1);
        this.finalizedItemsPage.set(1);
        this.loadActiveProcesses();
        this.loadHistory();

        this.successTitle.set('Processo finalizado');
        this.successMessage.set(
          `${total} ${total === 1 ? 'unidade foi adicionada' : 'unidades foram adicionadas'} ao estoque a partir do processo ${process.name}.`,
        );
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao finalizar processo', err),
    });
  }

  // ── Detalhes do processo ───────────────────────
  protected openProcessDetails(process: CountingProcess): void {
    this.processDetails.set(process);
    this.processDetailsPage.set(1);
  }

  protected closeProcessDetails(): void {
    this.processDetails.set(null);
  }

  protected continueCountingFromDetails(process: CountingProcess): void {
    this.closeProcessDetails();
    this.openProcessCounting(process);
  }

  protected removeProcessItem(item: CountingItem): void {
    const process = this.processDetails();

    if (!process || process.status !== 'active') {
      return;
    }

    const confirmed = window.confirm(
      `Remover “${item.item_name}” (${item.quantity} unidades) deste processo?`,
    );

    if (!confirmed) {
      return;
    }

    this.api.removeProcessItem(process.id, item.id).subscribe({
      next: () => {
        this.api.getProcess(process.id).subscribe({
          next: (updated) => {
            this.processDetails.set(updated);
            this.processDetailsPage.set(1);
          },
        });
        this.loadActiveProcesses();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao remover item', err),
    });
  }

  // ── Helpers de template ────────────────────────
  protected categoryName(categoryId: string | null | undefined): string {
    if (!categoryId) {
      return 'Sem categoria';
    }

    return this.categories().find((category) => category.id === categoryId)?.name ?? 'Categoria';
  }

  protected directionLabel(direction: MovementDirection): string {
    return direction === 'exit' ? 'Saída' : 'Entrada';
  }

  protected directionClass(direction: MovementDirection): string {
    return direction === 'exit' ? 'movement--exit' : 'movement--entry';
  }

  protected formatDate(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }

    // Datas da API são datas de calendário; usamos apenas a parte yyyy-mm-dd
    // e meio-dia local para evitar deslocamento de fuso.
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

  protected processItemCount(process: CountingProcess): number {
    return process.items_count ?? process.items.length;
  }

  protected processTotal(process: CountingProcess): number {
    return (
      process.total_quantity ?? process.items.reduce((total, item) => total + item.quantity, 0)
    );
  }

  protected closeSuccessModal(): void {
    this.successTitle.set('');
    this.successMessage.set('');

    if (this.activeTab() === 'history') {
      this.loadHistory();
    } else {
      this.loadActiveProcesses();
    }
  }

  private resetEntryForm(
    categoryId: string = this.entryForm.categoryId,
    direction: MovementDirection = this.entryForm.direction,
  ): void {
    this.entryForm = {
      itemName: '',
      categoryId,
      direction,
      quantity: 1,
      date: todayIso(),
    };
    this.entryErrors = {
      itemName: '',
      quantity: '',
      date: '',
    };
    this.selectedStockItemId.set(null);
    this.itemSearchOpen.set(false);
  }

  private handleError(title: string, err: HttpErrorResponse): void {
    emitErrorToast(
      title,
      err.error?.message ?? err.error?.error ?? err.error?.error?.message ?? 'Tente novamente',
    );
  }
}
