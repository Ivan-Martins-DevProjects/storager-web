import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { PaginationComponent } from '../../../components/pagination/pagination';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import {
  NotificationApiService,
  NotificationUser,
} from '../../../services/notification-api.service';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-user-picker-modal',
  imports: [PaginationComponent],
  templateUrl: './user-picker-modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './user-picker-modal.css',
})
export class UserPickerModal implements OnInit {
  private readonly api = inject(NotificationApiService);

  title = input.required<string>();
  selectedUsers = input<NotificationUser[]>([]);

  applied = output<NotificationUser[]>();
  closed = output<void>();

  protected readonly users = signal<NotificationUser[]>([]);
  protected readonly loading = signal(false);
  protected readonly page = signal(1);
  protected readonly totalPages = signal(1);
  protected readonly search = signal('');
  protected readonly selected = signal<Map<string, NotificationUser>>(new Map());

  protected readonly selectedCount = computed(() => this.selected().size);

  ngOnInit(): void {
    const initial = new Map<string, NotificationUser>();
    for (const user of this.selectedUsers()) {
      initial.set(user.id, user);
    }

    this.selected.set(initial);
    this.load();
  }

  protected load(): void {
    this.loading.set(true);

    this.api.listUsers(this.page(), PAGE_SIZE, this.search()).subscribe({
      next: (response) => {
        this.users.set(response.items);
        this.page.set(response.pagination.page);
        this.totalPages.set(Math.max(1, response.pagination.pages));
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        emitErrorToast(
          'Erro ao carregar usuários',
          err.error?.message ?? err.error?.error ?? 'Tente novamente em instantes.',
        );
      },
    });
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this.load();
  }

  protected changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected isSelected(userId: string): boolean {
    return this.selected().has(userId);
  }

  protected toggle(user: NotificationUser): void {
    this.selected.update((current) => {
      const next = new Map(current);

      if (next.has(user.id)) {
        next.delete(user.id);
      } else {
        next.set(user.id, user);
      }

      return next;
    });
  }

  protected selectPage(): void {
    this.selected.update((current) => {
      const next = new Map(current);
      for (const user of this.users()) {
        next.set(user.id, user);
      }

      return next;
    });
  }

  protected clearSelection(): void {
    this.selected.set(new Map());
  }

  protected apply(): void {
    this.applied.emit(Array.from(this.selected().values()));
    this.closed.emit();
  }

  protected close(): void {
    this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }
}
