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

type VerificationStatus = 'idle' | 'verifying' | 'verified' | 'error';

@Component({
  selector: 'app-verification-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './verification-page.html',
  styleUrls: [
    '../login/login-page.css',
    '../recovery/recovery-page.css',
    './verification-page.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class VerificationPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  protected readonly token = signal('');
  protected email = '';
  protected readonly isVerifyingToken = computed(() => this.token().length > 0);
  protected readonly status = signal<VerificationStatus>('idle');
  protected readonly error = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly loading = signal(false);
  protected readonly resendSent = signal(false);

  ngOnInit(): void {
    this.token.set(this.route.snapshot.queryParamMap.get('token')?.trim() ?? '');
    this.email = this.route.snapshot.queryParamMap.get('email')?.trim() ?? '';
    this.updateMetadata();

    if (this.isVerifyingToken()) {
      this.verify();
    }
  }

  protected verify(): void {
    const token = this.token();
    if (!token) {
      return;
    }

    this.status.set('verifying');
    this.clearError();

    this.auth.verifyEmail(token).subscribe({
      next: () => this.status.set('verified'),
      error: (err) => {
        this.status.set('error');
        this.showError(
          this.messageFrom(err, 'Não foi possível confirmar o e-mail. O link pode ter expirado.'),
        );
      },
    });
  }

  protected resend(): void {
    const email = this.email.trim();
    if (!email) {
      this.showError('Informe o e-mail usado no cadastro.');
      return;
    }

    this.loading.set(true);
    this.clearError();

    this.auth.resendVerification(email).subscribe({
      next: () => {
        this.loading.set(false);
        this.resendSent.set(true);
      },
      error: (err) => {
        this.loading.set(false);
        this.showError(this.messageFrom(err, 'Não foi possível reenviar o link. Tente novamente.'));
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
    const pageTitle = 'Confirmação de e-mail — Storager';
    const description = 'Confirme seu e-mail para ativar sua conta Storager.';

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }
}
