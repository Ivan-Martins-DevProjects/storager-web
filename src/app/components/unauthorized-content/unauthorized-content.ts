import { Component, ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unauthorized-content',
  imports: [],
  templateUrl: './unauthorized-content.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './unauthorized-content.css',
})
export class UnauthorizedContent {
  private router = inject(Router);

  goHome() {
    this.router.navigate(['/dashboard']);
  }
}
