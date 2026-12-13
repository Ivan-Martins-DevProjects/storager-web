import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-recovery-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './recovery-page.html',
  styleUrls: ['../login/login-page.css', './recovery-page.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RecoveryPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  protected readonly token = signal('');
  protected readonly isResetMode = computed(() => this.token().length > 0);
  protected email = '';
  protected password = '';
  protected confirmPassword = '';
  protected readonly error = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly loading = signal(false);
  protected readonly emailSent = signal(false);
  protected readonly passwordReset = signal(false);

  ngOnInit(): void {
    this.token.set(this.route.snapshot.queryParamMap.get('token')?.trim() ?? '');
    this.updateMetadata();
  }

  protected requestReset(): void {
    const email = this.email.trim();
    if (!email) {
      this.showError('Informe o e-mail da sua conta.');
      return;
    }

    this.loading.set(true);
    this.clearError();

    this.auth.forgotPassword(email).subscribe({
      next: () => {
        this.loading.set(false);
        this.emailSent.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.showError(this.messageFrom(err, 'Não foi possível enviar o link. Tente novamente.'));
      },
    });
  }

  protected doResetPassword(): void {
    if (this.password.length < 8) {
      this.showError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showError('As senhas não conferem.');
      return;
    }

    this.loading.set(true);
    this.clearError();

    this.auth.resetPassword(this.token(), this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.passwordReset.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.showError(
          this.messageFrom(err, 'Não foi possível redefinir a senha. Solicite um novo link.'),
        );
      },
    });
  }

  private messageFrom(err: any, fallback: string): string {
    if (err?.status === 0) {
      return 'Servidor indisponível. Verifique se o backend está rodando.';
    }

    return err?.error?.message ?? err?.error?.error ?? fallback;
  }

  private showError(message: string): void {
    this.errorMessage.set(message);
    this.error.set(true);
  }

  private clearError(): void {
    this.error.set(false);
    this.errorMessage.set('');
  }

  private updateMetadata(): void {
    const resetMode = this.isResetMode();
    const pageTitle = resetMode ? 'Redefinir senha — Storager' : 'Recuperar acesso — Storager';
    const description = resetMode
      ? 'Defina uma nova senha para acessar sua conta Storager.'
      : 'Recupere o acesso à sua conta Storager por e-mail.';

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }
}
