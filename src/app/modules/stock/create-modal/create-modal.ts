import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { StockType } from '../stock';
import { CustomSelect, SelectOption } from '../../../components/custom-select/custom-select';

@Component({
  selector: 'app-create-modal',
  imports: [FormsModule, CustomSelect],
  templateUrl: './create-modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './create-modal.css',
})
export class CreateModal {
  isOpen = signal<boolean>(false);

  title = input<string>('');
  confirmBtnTitle = input<string>('');
  categories = input<{ id: string; name: string }[]>([]);
  showCategory = input(true);

  received = input<StockType>();
  submitted = output<StockType>();

  readonly isEditMode = computed(() => Boolean(this.received()?.id));

  protected readonly categoryOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Sem categoria' },
    ...this.categories().map((category) => ({ value: category.id, label: category.name })),
  ]);

  errors = {
    name: '',
  };

  formData: StockType = {
    id: '',
    name: '',
    description: '',
    active: true,
    category_id: null,
  };

  constructor() {
    effect(() => {
      const data = this.received();

      if (data) {
        this.formData = {
          ...data,
          active: data.active ?? true,
          category_id: data.category_id ?? null,
        };
      }
    });
  }

  openModal(): void {
    const data = this.received();

    this.formData = data
      ? { ...data, active: data.active ?? true, category_id: data.category_id ?? null }
      : this.createEmptyForm();

    this.clearErrors();
    this.isOpen.set(true);
  }

  closeModal(): void {
    this.isOpen.set(false);
    this.clearErrors();
  }

  private createEmptyForm(): StockType {
    return {
      id: '',
      name: '',
      description: '',
      active: true,
      category_id: null,
    };
  }

  clearErrors(): void {
    this.errors = {
      name: '',
    };
  }

  validateForm(): boolean {
    this.clearErrors();

    if (!this.formData.name.trim()) {
      this.errors.name = 'O campo nome é obrigatório.';
      return false;
    }

    return true;
  }

  onSubmit(): void {
    if (!this.validateForm()) return;

    this.submitted.emit({ ...this.formData });

    this.formData = this.createEmptyForm();

    this.closeModal();
  }

  protected onCategoryChange(value: string): void {
    this.formData.category_id = value || null;
  }
}
