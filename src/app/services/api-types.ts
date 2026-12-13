export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  pages: number;
}

export interface PagedResult<T> {
  items: T[];
  pagination: Pagination;
}
