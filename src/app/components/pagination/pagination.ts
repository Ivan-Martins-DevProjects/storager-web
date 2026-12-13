import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './pagination.css',
})
export class PaginationComponent {
  currentPage = input.required<number>();
  totalPages = input.required<number>();

  maxVisiblePages = input(5);

  pageChange = output<number>();

  pages = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    const max = this.maxVisiblePages();

    // Não precisa de "..."
    if (total <= max) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }

    const pages: (number | 'ellipsis')[] = [];

    const half = Math.floor(max / 2);

    let start = current - half;
    let end = current + half;

    // Corrige o tamanho da janela
    if (start < 2) {
      start = 2;
      end = max - 1;
    }

    if (end > total - 1) {
      end = total - 1;
      start = total - max + 2;
    }

    // Primeira página
    pages.push(1);

    // Reticências antes
    if (start > 2) {
      pages.push('ellipsis');
    }

    // Páginas do meio
    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    // Reticências depois
    if (end < total - 1) {
      pages.push('ellipsis');
    }

    // Última página
    pages.push(total);

    return pages;
  });

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) {
      return;
    }

    if (page === this.currentPage()) {
      return;
    }

    this.pageChange.emit(page);
  }
}
