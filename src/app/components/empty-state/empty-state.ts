import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  imports: [],
  templateUrl: './empty-state.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './empty-state.css',
})
export class EmptyState {
  title = input<string>('Nenhum dado encontrado');
  description = input<string>('Não existem informações disponíveis para exibir no momento.');

  actionLabel = input<string | null>(null);

  action = output<void>();
}
