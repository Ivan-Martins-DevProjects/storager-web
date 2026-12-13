import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { API_CONTEXT, API_VERSION, SKIP_AUTH, ApiVersion } from './base-service';
import type { Pagination } from './api-types';

export interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryPayload {
  name: string;
  description: string;
  active?: boolean;
}

export interface CountingStockItem {
  id: string;
  name: string;
  description: string;
  category_id: string | null;
  category?: Category | null;
  quantity: number;
  active: boolean;
}

export type MovementDirection = 'entry' | 'exit';

export interface CountingItem {
  id: string;
  process_id: string;
  stock_item_id: string;
  item_name: string;
  category_id: string | null;
  category_name: string;
  direction: MovementDirection;
  quantity: number;
  user_id: string;
  user_name: string;
  counted_at: string;
  created_at: string;
}

export type CountingStatus = 'active' | 'finalized' | 'cancelled';

export interface CountingProcess {
  id: string;
  name: string;
  description: string;
  user_id: string;
  status: CountingStatus;
  direction: MovementDirection;
  start_date: string | null;
  created_at: string;
  updated_at: string;
  finalized_at: string | null;
  cancelled_at: string | null;
  items: CountingItem[];
  items_count: number;
  total_quantity: number;
}

export interface FinalizedCountingItem {
  id: string;
  process_id: string;
  process_name: string;
  stock_item_id: string;
  item_name: string;
  category_id: string | null;
  category_name: string;
  direction: MovementDirection;
  quantity: number;
  user_id: string;
  user_name: string;
  counted_at: string;
  finalized_by: string;
  finalized_at: string;
  created_at: string;
}

export interface IndividualEntry {
  id: string;
  stock_item_id: string;
  item_name: string;
  category_id: string | null;
  category_name: string;
  direction: MovementDirection;
  quantity: number;
  date: string;
  user_id: string;
  user_name: string;
  created_at: string;
}

export interface StockMovement {
  id: string;
  source: 'individual' | 'process';
  stock_item_id: string;
  item_name: string;
  category_id: string | null;
  category_name: string;
  direction: MovementDirection;
  quantity: number;
  balance_after: number;
  date: string;
  user_id: string;
  user_name: string;
  process_id?: string;
  process_name?: string;
  created_at: string;
}

export interface StockItemDetailResponse {
  item: CountingStockItem;
  movements: StockMovement[];
  pagination: Pagination;
}

export interface EntryHistoryFilters {
  itemName?: string;
  categoryId?: string;
  direction?: string;
  userName?: string;
}

export interface FinalizedHistoryFilters extends EntryHistoryFilters {
  processName?: string;
}

export interface PagedResponse<T> {
  items: T[];
  pagination: Pagination;
  total_quantity?: number;
}

export interface ProcessPayload {
  name: string;
  description: string;
  start_date?: string;
  direction: MovementDirection;
}

export interface CountingItemPayload {
  stock_item_id?: string;
  item_name?: string;
  category_id?: string | null;
  direction: MovementDirection;
  quantity: number;
  date: string;
}

function buildParams(values: Record<string, string | number | undefined | null>): HttpParams {
  let params = new HttpParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  }

  return params;
}

function apiContext(service: string): HttpContext {
  return new HttpContext()
    .set(API_CONTEXT, service)
    .set(API_VERSION, ApiVersion.V1)
    .set(SKIP_AUTH, false);
}

@Injectable({ providedIn: 'root' })
export class CategoryApiService {
  private readonly http = inject(HttpClient);

  list(page: number, pageSize: number, name = '') {
    return this.http.get<PagedResponse<Category>>('/list-all-items', {
      params: buildParams({ page, page_size: pageSize, name }),
      context: apiContext('category_service'),
    });
  }

  listAll() {
    return this.http.get<{ items: Category[] }>('/list-all', {
      context: apiContext('category_service'),
    });
  }

  create(payload: CategoryPayload) {
    return this.http.post('/create', payload, {
      context: apiContext('category_service'),
    });
  }

  update(id: string, payload: CategoryPayload) {
    return this.http.put(`/${id}`, payload, {
      context: apiContext('category_service'),
    });
  }

  remove(id: string) {
    return this.http.delete(`/${id}`, {
      context: apiContext('category_service'),
    });
  }
}

@Injectable({ providedIn: 'root' })
export class CountingApiService {
  private readonly http = inject(HttpClient);

  listProcesses(params: {
    page: number;
    page_size: number;
    status?: CountingStatus;
    start_date?: string;
    end_date?: string;
  }) {
    return this.http.get<PagedResponse<CountingProcess>>('/processes', {
      params: buildParams(params),
      context: apiContext('counting_service'),
    });
  }

  getProcess(id: string) {
    return this.http.get<CountingProcess>(`/processes/${id}`, {
      context: apiContext('counting_service'),
    });
  }

  createProcess(payload: ProcessPayload) {
    return this.http.post('/processes', payload, {
      context: apiContext('counting_service'),
    });
  }

  updateProcess(id: string, payload: ProcessPayload) {
    return this.http.put(`/processes/${id}`, payload, {
      context: apiContext('counting_service'),
    });
  }

  cancelProcess(id: string) {
    return this.http.patch(
      `/processes/${id}/cancel`,
      {},
      {
        context: apiContext('counting_service'),
      },
    );
  }

  finalizeProcess(id: string) {
    return this.http.patch(
      `/processes/${id}/finalize`,
      {},
      {
        context: apiContext('counting_service'),
      },
    );
  }

  deleteProcess(id: string) {
    return this.http.delete(`/processes/${id}`, {
      context: apiContext('counting_service'),
    });
  }

  listProcessItems(id: string, page: number, pageSize: number) {
    return this.http.get<PagedResponse<CountingItem>>(`/processes/${id}/items`, {
      params: buildParams({ page, page_size: pageSize }),
      context: apiContext('counting_service'),
    });
  }

  addProcessItem(id: string, payload: CountingItemPayload) {
    return this.http.post(`/processes/${id}/items`, payload, {
      context: apiContext('counting_service'),
    });
  }

  removeProcessItem(processId: string, itemId: string) {
    return this.http.delete(`/processes/${processId}/items/${itemId}`, {
      context: apiContext('counting_service'),
    });
  }

  listStockItems(page: number, pageSize: number, categoryId = '', search = '') {
    return this.http.get<PagedResponse<CountingStockItem>>('/stock-items', {
      params: buildParams({ page, page_size: pageSize, category_id: categoryId, search }),
      context: apiContext('counting_service'),
    });
  }

  getStockItemDetail(id: string, page: number, pageSize: number, startDate = '', endDate = '') {
    return this.http.get<StockItemDetailResponse>(`/stock-items/${id}`, {
      params: buildParams({
        page,
        page_size: pageSize,
        start_date: startDate,
        end_date: endDate,
      }),
      context: apiContext('counting_service'),
    });
  }

  listEntries(
    page: number,
    pageSize: number,
    startDate = '',
    endDate = '',
    filters: EntryHistoryFilters = {},
  ) {
    return this.http.get<PagedResponse<IndividualEntry>>('/entries', {
      params: buildParams({
        page,
        page_size: pageSize,
        start_date: startDate,
        end_date: endDate,
        item_name: filters.itemName,
        category_id: filters.categoryId,
        direction: filters.direction,
        user_name: filters.userName,
      }),
      context: apiContext('counting_service'),
    });
  }

  createEntry(payload: CountingItemPayload) {
    return this.http.post('/entries', payload, {
      context: apiContext('counting_service'),
    });
  }

  listFinalizedItems(
    page: number,
    pageSize: number,
    startDate = '',
    endDate = '',
    filters: FinalizedHistoryFilters = {},
  ) {
    return this.http.get<PagedResponse<FinalizedCountingItem>>('/finalized-items', {
      params: buildParams({
        page,
        page_size: pageSize,
        start_date: startDate,
        end_date: endDate,
        item_name: filters.itemName,
        category_id: filters.categoryId,
        direction: filters.direction,
        user_name: filters.userName,
        process_name: filters.processName,
      }),
      context: apiContext('counting_service'),
    });
  }
}
