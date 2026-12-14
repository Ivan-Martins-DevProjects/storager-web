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
import { PaginationComponent } from '../../../components/pagination/pagination';
import { SuccessModal } from '../../../components/success-modal/success-modal';
import { UnauthorizedContent } from '../../../components/unauthorized-content/unauthorized-content';
import { emitErrorToast } from '../../../components/error-toast/error-toast.events';
import { AuthService } from '../../../services/auth.service';
import {
  PermissionsResponse,
  RoleGroup,
  RoleSummary,
  UserAdmin,
  UserAdminApiService,
  UserAdminPayload,
  UserAdminPage,
} from '../../../services/user-admin-api.service';

const PAGE_SIZE = 12;
type Tab = 'users' | 'groups';

@Component({
  selector: 'app-users-page',
  imports: [FormsModule, PaginationComponent, SuccessModal, UnauthorizedContent],
  templateUrl: './users-page.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit {
  private readonly api = inject(UserAdminApiService);
  private readonly auth = inject(AuthService);

  protected readonly tab = signal<Tab>('users');
  protected readonly loading = signal(false);
  protected readonly unauthorized = signal(false);

  protected readonly users = signal<UserAdmin[]>([]);
  protected readonly page = signal(1);
  protected readonly totalPages = signal(1);
  protected readonly search = signal('');

  protected readonly roles = signal<RoleSummary[]>([]);
  protected readonly groups = signal<RoleGroup[]>([]);

  protected readonly currentUserId = computed(() => this.auth.user()?.id ?? '');

  protected readonly showTutorialMock = computed(
    () => this.users().length === 0 && this.auth.isTutorialPending('users'),
  );

  protected readonly canCreateUser = computed(() => this.auth.hasRole('admin', 'user-create'));
  protected readonly canUpdateUser = computed(() => this.auth.hasRole('admin', 'user-update'));
  protected readonly canDeleteUser = computed(() => this.auth.hasRole('admin', 'user-delete'));
  protected readonly canResetTutorials = computed(() => this.auth.hasRole('admin', 'user-update'));
  protected readonly canCreateGroup = computed(() =>
    this.auth.hasRole('admin', 'role-group-create'),
  );
  protected readonly canUpdateGroup = computed(() =>
    this.auth.hasRole('admin', 'role-group-update'),
  );
  protected readonly canDeleteGroup = computed(() =>
    this.auth.hasRole('admin', 'role-group-delete'),
  );

  protected readonly filteredUsers = computed(() => {
    const term = this.search().trim().toLocaleLowerCase('pt-BR');

    if (!term) {
      return this.users();
    }

    return this.users().filter(
      (user) =>
        user.name.toLocaleLowerCase('pt-BR').includes(term) ||
        user.email.toLocaleLowerCase('pt-BR').includes(term),
    );
  });

  protected readonly userModalOpen = signal(false);
  protected readonly editingUser = signal<UserAdmin | null>(null);
  protected userForm = {
    name: '',
    email: '',
    password: '',
    active: true,
  };
  protected userErrors = {
    name: '',
    email: '',
    password: '',
  };
  protected readonly selectedGroupIds = signal<string[]>([]);

  protected readonly groupModalOpen = signal(false);
  protected readonly editingGroup = signal<RoleGroup | null>(null);
  protected groupForm = {
    name: '',
    description: '',
    active: true,
  };
  protected groupErrors = {
    name: '',
  };
  protected readonly selectedGroupRoleIds = signal<string[]>([]);

  protected readonly successTitle = signal('');
  protected readonly successMessage = signal('');

  ngOnInit(): void {
    this.loadPermissions();
    this.loadUsers();
  }

  protected loadUsers(): void {
    this.loading.set(true);

    this.api.listUsers(this.page(), PAGE_SIZE).subscribe({
      next: (response: UserAdminPage) => {
        this.users.set(response.items);
        this.page.set(response.pagination.page);
        this.totalPages.set(Math.max(1, response.pagination.pages));
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 403) {
          this.unauthorized.set(true);
          return;
        }

        this.handleError('Erro ao carregar usuários', err);
      },
    });
  }

  protected loadPermissions(): void {
    this.api.permissions().subscribe({
      next: (response: PermissionsResponse) => {
        this.roles.set(response.roles);
        this.groups.set(response.groups);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 403) {
          this.unauthorized.set(true);
        }
      },
    });
  }

  protected loadGroups(): void {
    this.api.listGroups().subscribe({
      next: (response) => this.groups.set(response.items),
      error: (err: HttpErrorResponse) => this.handleError('Erro ao carregar grupos', err),
    });
  }

  protected selectTab(tab: Tab): void {
    this.tab.set(tab);

    if (tab === 'groups') {
      this.loadGroups();
    }
  }

  protected changePage(page: number): void {
    this.page.set(page);
    this.loadUsers();
  }

  protected openCreateUser(): void {
    this.editingUser.set(null);
    this.userForm = { name: '', email: '', password: '', active: true };
    this.userErrors = { name: '', email: '', password: '' };
    this.selectedGroupIds.set([]);
    this.userModalOpen.set(true);
  }

  protected openEditUser(user: UserAdmin): void {
    this.editingUser.set(user);
    this.userForm = {
      name: user.name,
      email: user.email,
      password: '',
      active: user.active,
    };
    this.userErrors = { name: '', email: '', password: '' };
    this.selectedGroupIds.set([...user.group_ids]);
    this.userModalOpen.set(true);
  }

  protected closeUserModal(): void {
    this.userModalOpen.set(false);
    this.editingUser.set(null);
  }

  protected toggleGroup(groupId: string): void {
    this.selectedGroupIds.update((ids) =>
      ids.includes(groupId) ? ids.filter((id) => id !== groupId) : [...ids, groupId],
    );
  }

  protected isGroupSelected(groupId: string): boolean {
    return this.selectedGroupIds().includes(groupId);
  }

  protected submitUser(): void {
    this.userErrors = { name: '', email: '', password: '' };

    const editing = this.editingUser();
    const name = this.userForm.name.trim();
    const email = this.userForm.email.trim().toLowerCase();
    const password = this.userForm.password;

    let valid = true;

    if (name.length < 3) {
      this.userErrors.name = 'Informe um nome com ao menos 3 caracteres.';
      valid = false;
    }

    if (!email.includes('@')) {
      this.userErrors.email = 'Informe um email válido.';
      valid = false;
    }

    if (!editing && password.length < 8) {
      this.userErrors.password = 'A senha deve possuir ao menos 8 caracteres.';
      valid = false;
    }

    if (editing && password && password.length < 8) {
      this.userErrors.password = 'A nova senha deve possuir ao menos 8 caracteres.';
      valid = false;
    }

    if (!valid) {
      return;
    }

    const payload: UserAdminPayload = {
      name,
      email,
      active: this.userForm.active,
      // Permissões diretas não são gerenciadas aqui: usuários herdam tudo dos grupos.
      role_ids: [],
      group_ids: this.selectedGroupIds(),
    };

    if (password) {
      payload.password = password;
    }

    const request = editing
      ? this.api.updateUser(editing.id, payload)
      : this.api.createUser(payload);

    request.subscribe({
      next: () => {
        this.successTitle.set(editing ? 'Usuário atualizado' : 'Usuário criado');
        this.successMessage.set(
          editing
            ? `O usuário ${name} foi atualizado com sucesso.`
            : `O usuário ${name} foi criado com sucesso.`,
        );
        this.closeUserModal();
      },
      error: (err: HttpErrorResponse) =>
        this.handleError(editing ? 'Erro ao atualizar usuário' : 'Erro ao criar usuário', err),
    });
  }

  protected deleteUser(user: UserAdmin): void {
    if (user.id === this.currentUserId()) {
      emitErrorToast('Ação não permitida', 'Você não pode excluir o próprio usuário.');
      return;
    }

    if (!window.confirm(`Excluir o usuário “${user.name}”?`)) {
      return;
    }

    this.api.deleteUser(user.id).subscribe({
      next: () => {
        this.successTitle.set('Usuário excluído');
        this.successMessage.set(`O usuário ${user.name} foi excluído.`);
        this.loadUsers();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao excluir usuário', err),
    });
  }

  protected resetUserTutorials(user: UserAdmin): void {
    if (
      !window.confirm(
        `Redefinir os tutoriais de “${user.name}”? Eles voltarão a ser exibidos no próximo acesso.`,
      )
    ) {
      return;
    }

    this.api.resetUserTutorials(user.id).subscribe({
      next: () => {
        this.successTitle.set('Tutoriais redefinidos');
        this.successMessage.set(
          `Os tutoriais de ${user.name} foram redefinidos e voltarão a aparecer no próximo acesso.`,
        );
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao redefinir tutoriais', err),
    });
  }

  protected openCreateGroup(): void {
    this.editingGroup.set(null);
    this.groupForm = { name: '', description: '', active: true };
    this.groupErrors = { name: '' };
    this.selectedGroupRoleIds.set([]);
    this.groupModalOpen.set(true);
  }

  protected openEditGroup(group: RoleGroup): void {
    this.editingGroup.set(group);
    this.groupForm = {
      name: group.name,
      description: group.description,
      active: group.active,
    };
    this.groupErrors = { name: '' };
    this.selectedGroupRoleIds.set([...group.role_ids]);
    this.groupModalOpen.set(true);
  }

  protected closeGroupModal(): void {
    this.groupModalOpen.set(false);
    this.editingGroup.set(null);
  }

  protected toggleGroupRole(roleId: string): void {
    this.selectedGroupRoleIds.update((ids) =>
      ids.includes(roleId) ? ids.filter((id) => id !== roleId) : [...ids, roleId],
    );
  }

  protected isGroupRoleSelected(roleId: string): boolean {
    return this.selectedGroupRoleIds().includes(roleId);
  }

  protected submitGroup(): void {
    this.groupErrors = { name: '' };

    const editing = this.editingGroup();
    const name = this.groupForm.name.trim();

    if (name.length < 3) {
      this.groupErrors.name = 'Informe um nome com ao menos 3 caracteres.';
      return;
    }

    const payload = {
      name,
      description: this.groupForm.description.trim(),
      active: this.groupForm.active,
      role_ids: this.selectedGroupRoleIds(),
    };

    const request = editing
      ? this.api.updateGroup(editing.id, payload)
      : this.api.createGroup(payload);

    request.subscribe({
      next: () => {
        this.successTitle.set(editing ? 'Grupo atualizado' : 'Grupo criado');
        this.successMessage.set(
          editing
            ? `O grupo ${name} foi atualizado com sucesso.`
            : `O grupo ${name} foi criado com sucesso.`,
        );
        this.closeGroupModal();
        this.loadGroups();
        this.loadPermissions();
      },
      error: (err: HttpErrorResponse) =>
        this.handleError(editing ? 'Erro ao atualizar grupo' : 'Erro ao criar grupo', err),
    });
  }

  protected deleteGroup(group: RoleGroup): void {
    if (
      !window.confirm(
        `Excluir o grupo “${group.name}”? Os usuários perderão as permissões herdadas.`,
      )
    ) {
      return;
    }

    this.api.deleteGroup(group.id).subscribe({
      next: () => {
        this.successTitle.set('Grupo excluído');
        this.successMessage.set(`O grupo ${group.name} foi excluído.`);
        this.loadGroups();
        this.loadPermissions();
      },
      error: (err: HttpErrorResponse) => this.handleError('Erro ao excluir grupo', err),
    });
  }

  protected closeSuccessModal(): void {
    this.successTitle.set('');
    this.successMessage.set('');
    this.loadUsers();
    this.loadGroups();
    this.loadPermissions();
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
