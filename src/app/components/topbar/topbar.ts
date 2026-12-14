import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './topbar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './topbar.css',
})
export class Topbar {
  private readonly auth = inject(AuthService);

  protected readonly user = this.auth.user;
  protected readonly settingsOpen = signal(false);
  protected readonly mobileOpen = signal(false);

  protected readonly canSeeDashboard = computed(() => this.auth.hasRole('admin', 'dashboard-read'));
  protected readonly canSeeStock = computed(() => this.auth.hasRole('admin', 'stock-reader'));
  protected readonly canSeeCounting = computed(() => this.auth.hasRole('admin', 'counting-read'));
  protected readonly canSeeHistory = computed(() => this.auth.hasRole('admin', 'counting-read'));
  protected readonly canSeeOrganization = computed(() => this.auth.hasRole('admin'));
  protected readonly canSeeCategories = computed(() => this.auth.hasRole('admin', 'category-read'));
  protected readonly canSeeUsers = computed(() => this.auth.hasRole('admin', 'user-read'));
  protected readonly canSeeNotifications = computed(() => this.auth.hasRole('admin'));
  protected readonly canSeeSettings = computed(
    () =>
      this.canSeeOrganization() ||
      this.canSeeCategories() ||
      this.canSeeUsers() ||
      this.canSeeNotifications(),
  );
  protected readonly homeLink = computed(() => this.auth.defaultRoute());

  protected readonly initials = computed(() => {
    const name = this.user()?.name?.trim() ?? '';

    if (!name) {
      return '?';
    }

    const parts = name.split(/\s+/);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  });

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;

    if (!target?.closest('.topbar__settings')) {
      this.settingsOpen.set(false);
    }

    if (!target?.closest('.topbar__menu-toggle') && !target?.closest('.topbar__mobile-panel')) {
      this.mobileOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeMenus();
  }

  protected toggleSettings(event: MouseEvent): void {
    event.stopPropagation();
    this.settingsOpen.update((open) => !open);
    this.mobileOpen.set(false);
  }

  protected toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.mobileOpen.update((open) => !open);
    this.settingsOpen.set(false);
  }

  protected closeMenus(): void {
    this.settingsOpen.set(false);
    this.mobileOpen.set(false);
  }

  protected doLogout(): void {
    this.closeMenus();
    this.auth.logout().subscribe();
  }
}
