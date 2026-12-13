import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-custom-select',
  imports: [OverlayModule],
  templateUrl: './custom-select.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './custom-select.css',
})
export class CustomSelect {
  options = input.required<SelectOption[]>();
  value = input<string>('');
  placeholder = input<string>('Selecione');
  ariaLabel = input<string>('Selecionar opção');
  invalid = input(false);

  valueChange = output<string>();

  protected readonly open = signal(false);

  protected readonly selectedLabel = computed(
    () =>
      this.options().find((option) => option.value === this.value())?.label ?? this.placeholder(),
  );

  protected readonly positions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 6,
    },
  ];

  protected toggle(): void {
    this.open.update((value) => !value);
  }

  protected close(): void {
    this.open.set(false);
  }

  protected select(option: SelectOption): void {
    this.valueChange.emit(option.value);
    this.close();
  }
}
