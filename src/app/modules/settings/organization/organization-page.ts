import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { SuccessModal } from '../../../components/success-modal/success-modal';
import { UnauthorizedContent } from '../../../components/unauthorized-content/unauthorized-content';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import { AuthService } from '../../../services/auth.service';
import { Organization, OrganizationApiService } from '../../../services/organization-api.service';

@Component({
  selector: 'app-organization-page',
  imports: [FormsModule, SuccessModal, UnauthorizedContent],
  templateUrl: './organization-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './organization-page.css',
})
export class OrganizationPage implements OnInit {
  private readonly api = inject(OrganizationApiService);
  private readonly auth = inject(AuthService);

  protected readonly organization = signal<Organization | null>(null);
  protected readonly loading = signal(true);
  protected readonly unauthorized = signal(false);
  protected readonly saving = signal(false);

  protected form = {
    name: '',
    email: '',
    document: '',
    phone: '',
    address: '',
  };

  protected errors = {
    name: '',
    email: '',
  };

  protected readonly successTitle = signal('');
  protected readonly successMessage = signal('');

  protected readonly deleteModalOpen = signal(false);
  protected readonly deleting = signal(false);
  protected deleteForm = {
    password: '',
    confirmationName: '',
  };
  protected deleteErrors = {
    password: '',
    confirmationName: '',
  };

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);

    this.api.get().subscribe({
      next: (organization) => {
        this.applyOrganization(organization);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 403) {
          this.unauthorized.set(true);
          return;
        }

        this.handleError('Erro ao carregar a empresa', err);
      },
    });
  }

  protected save(): void {
    this.errors = { name: '', email: '' };

    const name = this.form.name.trim();
    const email = this.form.email.trim().toLowerCase();

    let valid = true;

    if (name.length < 2) {
      this.errors.name = 'Informe o nome da empresa.';
      valid = false;
    }

    if (!email.includes('@')) {
      this.errors.email = 'Informe um email válido.';
      valid = false;
    }

    if (!valid) {
      return;
    }

    this.saving.set(true);

    this.api
      .update({
        name,
        email,
        document: this.form.document.trim(),
        phone: this.form.phone.trim(),
        address: this.form.address.trim(),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);

          const current = this.organization();
          if (current) {
            this.organization.set({
              ...current,
              name,
              email,
              document: this.form.document.trim(),
              phone: this.form.phone.trim(),
              address: this.form.address.trim(),
            });
          }

          this.auth.me().subscribe({ error: () => undefined });

          this.successTitle.set('Empresa atualizada');
          this.successMessage.set('Os dados da empresa foram atualizados com sucesso.');
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.handleError('Erro ao atualizar a empresa', err);
        },
      });
  }

  protected openDeleteModal(): void {
    this.deleteForm = { password: '', confirmationName: '' };
    this.deleteErrors = { password: '', confirmationName: '' };
    this.deleteModalOpen.set(true);
  }

  protected closeDeleteModal(): void {
    this.deleteModalOpen.set(false);
  }

  protected confirmDelete(): void {
    const organization = this.organization();

    if (!organization) {
      return;
    }

    this.deleteErrors = { password: '', confirmationName: '' };

    let valid = true;

    if (!this.deleteForm.password) {
      this.deleteErrors.password = 'Informe sua senha.';
      valid = false;
    }

    if (this.deleteForm.confirmationName.trim() !== organization.name) {
      this.deleteErrors.confirmationName = 'Digite exatamente o nome da empresa.';
      valid = false;
    }

    if (!valid) {
      return;
    }

    this.deleting.set(true);

    this.api
      .remove({
        password: this.deleteForm.password,
        confirmation_name: this.deleteForm.confirmationName.trim(),
      })
      .subscribe({
        next: () => {
          this.deleting.set(false);
          this.closeDeleteModal();
          this.auth.logout().subscribe();
        },
        error: (err: HttpErrorResponse) => {
          this.deleting.set(false);
          this.handleError('Erro ao excluir a empresa', err);
        },
      });
  }

  protected closeSuccessModal(): void {
    this.successTitle.set('');
    this.successMessage.set('');
  }

  protected formatDate(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }

  private applyOrganization(organization: Organization): void {
    this.organization.set(organization);
    this.form = {
      name: organization.name,
      email: organization.email,
      document: organization.document ?? '',
      phone: organization.phone ?? '',
      address: organization.address ?? '',
    };
  }

  private handleError(title: string, err: HttpErrorResponse): void {
    if (err.status === 403) {
      this.unauthorized.set(true);
      return;
    }

    emitErrorToast(
      title,
      err.error?.message ?? err.error?.error ?? 'Não foi possível concluir a operação',
    );
  }
}
