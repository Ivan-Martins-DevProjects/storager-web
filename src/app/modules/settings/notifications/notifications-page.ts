import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { SuccessModal } from '../../../components/success-modal/success-modal';
import { UnauthorizedContent } from '../../../components/unauthorized-content/unauthorized-content';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import {
  NotificationApiService,
  NotificationTypeSettings,
  NotificationUser,
} from '../../../services/notification-api.service';
import { UserPickerModal } from './user-picker-modal';

const TYPE_DESCRIPTIONS: Record<string, string> = {
  process_entry: 'Enviado quando um processo de contagem de entrada é finalizado.',
  process_exit: 'Enviado quando um processo de contagem de saída é finalizado.',
  item_entry: 'Enviado quando uma entrada individual de item é registrada.',
  item_exit: 'Enviado quando uma retirada individual de item é registrada.',
};

const TYPE_ICONS: Record<string, string> = {
  process_entry: 'assignment_add',
  process_exit: 'assignment_return',
  item_entry: 'south_west',
  item_exit: 'north_east',
};

@Component({
  selector: 'app-notifications-page',
  imports: [SuccessModal, UnauthorizedContent, UserPickerModal],
  templateUrl: './notifications-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './notifications-page.css',
})
export class NotificationsPage implements OnInit {
  private readonly api = inject(NotificationApiService);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly unauthorized = signal(false);
  protected readonly types = signal<NotificationTypeSettings[]>([]);
  protected readonly selected = signal<Record<string, string[]>>({});
  protected readonly knownUsers = signal<Record<string, NotificationUser>>({});
  protected readonly pickerType = signal<NotificationTypeSettings | null>(null);
  protected readonly successTitle = signal('');
  protected readonly successMessage = signal('');

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);

    this.api.getSettings().subscribe({
      next: (response) => {
        this.types.set(response.types);

        const selected: Record<string, string[]> = {};
        const knownUsers: Record<string, NotificationUser> = {};

        for (const type of response.types) {
          selected[type.type] = [...(type.user_ids ?? [])];

          for (const user of type.users ?? []) {
            knownUsers[user.id] = user;
          }
        }

        this.selected.set(selected);
        this.knownUsers.set(knownUsers);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 403) {
          this.unauthorized.set(true);
          return;
        }

        this.handleError('Erro ao carregar notificações', err);
      },
    });
  }

  protected selectedFor(type: string): string[] {
    return this.selected()[type] ?? [];
  }

  protected selectedUsersFor(type: string): NotificationUser[] {
    const knownUsers = this.knownUsers();

    return this.selectedFor(type)
      .map((userId) => knownUsers[userId])
      .filter((user): user is NotificationUser => Boolean(user));
  }

  protected openPicker(type: NotificationTypeSettings): void {
    this.pickerType.set(type);
  }

  protected closePicker(): void {
    this.pickerType.set(null);
  }

  protected applyUsers(type: NotificationTypeSettings, users: NotificationUser[]): void {
    this.knownUsers.update((current) => {
      const next = { ...current };
      for (const user of users) {
        next[user.id] = user;
      }

      return next;
    });

    this.selected.update((current) => ({
      ...current,
      [type.type]: users.map((user) => user.id),
    }));

    this.closePicker();
  }

  protected save(): void {
    this.saving.set(true);

    const preferences = this.types().map((type) => ({
      type: type.type,
      user_ids: this.selectedFor(type.type),
    }));

    this.api.updateSettings(preferences).subscribe({
      next: () => {
        this.saving.set(false);
        this.successTitle.set('Notificações salvas');
        this.successMessage.set('Os destinatários de cada notificação foram atualizados.');
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.handleError('Erro ao salvar notificações', err);
      },
    });
  }

  protected closeSuccessModal(): void {
    this.successTitle.set('');
    this.successMessage.set('');
  }

  protected descriptionFor(type: string): string {
    return TYPE_DESCRIPTIONS[type] ?? 'Notificação de movimentação de estoque.';
  }

  protected iconFor(type: string): string {
    return TYPE_ICONS[type] ?? 'notifications';
  }

  private handleError(title: string, err: HttpErrorResponse): void {
    emitErrorToast(
      title,
      err.error?.message ?? err.error?.error ?? 'Tente novamente em instantes.',
    );
  }
}
