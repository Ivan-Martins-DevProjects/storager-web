import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import type { PagedResult, Pagination } from './api-types';
import { API_CONTEXT, API_VERSION, SKIP_AUTH, ApiVersion } from './base-service';
import { StockType } from '../modules/stock/stock';

export interface StockItem {
  id: string;
  name: string;
  description: string;
  active: boolean;
  quantity?: number;
  category_id?: string | null;
  category?: { id: string; name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface StockProductRequest {
  stockItems: StockProduct[];
  total_items: number;
  quantity: number;
}

export interface StockProduct {
  id: string;
  name: string;
  stock_item_id: string;
  created_by: string;
  last_count: string;
  created_at: string;
  updated_at: string;
}

export interface StockProductList {
  items: StockProduct[];
  total_items: number;
  quantity: number;
}

export interface StockProductPage {
  items: StockProductList;
  pagination: Pagination;
}

export interface DashboardMovement {
  id: string;
  item_name: string;
  source: 'individual' | 'process';
  direction: 'entry' | 'exit';
  quantity: number;
  date: string;
  user_name: string;
  process_name?: string;
}

export interface DashboardData {
  total_items: number;
  total_units: number;
  total_categories: number;
  out_of_stock: number;
  active_processes: number;
  finalized_processes: number;
  recent_movements: DashboardMovement[];
  monthly_data: { label: string; entries: number; exits: number }[];
  pie_data: { entries: number; exits: number };
}

export interface StockProductFilters {
  page: number;
  page_size: number;
  name?: string;
  start_date?: string;
  end_date?: string;
  min_quantity?: number;
  max_quantity?: number;
}

@Injectable({ providedIn: 'root' })
export class StockProductApiService {
  private readonly http = inject(HttpClient);
  private readonly context = 'stock_product_service';

  getAll(itemId: string, filters?: StockProductFilters) {
    let params = new HttpParams().set('id', itemId);

    if (filters) {
      params.set('page', filters.page).set('page_size', filters.page_size);

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value);
        }
      });
    }

    return this.http.get<StockProductPage>(`/list-all-items`, {
      params,
      context: new HttpContext()
        .set(API_CONTEXT, this.context)
        .set(API_VERSION, ApiVersion.V1)
        .set(SKIP_AUTH, false),
    });
  }
}

@Injectable({ providedIn: 'root' })
export class StockApiService {
  private readonly http = inject(HttpClient);
  private readonly context = 'stock_service';

  getAll(page = 1, pageSize = 20, categoryId = '') {
    const categoryParam = categoryId ? `&category_id=${encodeURIComponent(categoryId)}` : '';

    return this.http.get<PagedResult<StockItem>>(
      `/list-all-items?page=${page}&page_size=${pageSize}${categoryParam}`,
      {
        context: new HttpContext()
          .set(API_CONTEXT, this.context)
          .set(API_VERSION, ApiVersion.V1)
          .set(SKIP_AUTH, false),
      },
    );
  }

  createStockItem(input: StockType) {
    return this.http.post('/create-stock-item', input, {
      context: new HttpContext()
        .set(API_CONTEXT, this.context)
        .set(API_VERSION, ApiVersion.V1)
        .set(SKIP_AUTH, false),
    });
  }

  updateStockItem(id: string, input: StockType) {
    return this.http.put(`/update-stock-item/${id}`, input, {
      context: new HttpContext()
        .set(API_CONTEXT, this.context)
        .set(API_VERSION, ApiVersion.V1)
        .set(SKIP_AUTH, false),
    });
  }

  deleteStockItem(id: string) {
    return this.http.delete(`/delete-stock-item/${id}`, {
      context: new HttpContext()
        .set(API_CONTEXT, this.context)
        .set(API_VERSION, ApiVersion.V1)
        .set(SKIP_AUTH, false),
    });
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly http = inject(HttpClient);

  get() {
    return this.http.get<DashboardData>('', {
      context: new HttpContext()
        .set(API_CONTEXT, 'dashboard_service')
        .set(API_VERSION, ApiVersion.V1)
        .set(SKIP_AUTH, false),
    });
  }
}
