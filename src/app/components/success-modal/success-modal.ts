import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-success-modal',
  standalone: true,
  templateUrl: './success-modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './success-modal.css',
})
export class SuccessModal {
  title = input<string>('');
  message = input<string>('');

  closed = output<void>();

  close(): void {
    this.closed.emit();
  }
}
