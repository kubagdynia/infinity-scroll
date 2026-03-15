import { Injectable, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { PagedResponse } from '../../core/models/paged-response.model';
import { User } from '../../core/models/user.model';
import { UsersApiService } from '../../core/services/users-api.service';

const DEFAULT_PAGE_SIZE = 20;

@Injectable()
export class UsersListStore {
  private readonly requestedPages = new Set<number>();

  readonly users = signal<User[]>([]);
  readonly currentPage = signal(0);
  readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  readonly totalItems = signal(0);
  readonly totalPages = signal(0);
  readonly hasNextPage = signal(true);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly isInitialLoading = computed(() => this.isLoading() && this.currentPage() === 0);
  readonly isLoadingMore = computed(() => this.isLoading() && this.currentPage() > 0);
  readonly loadedItemsCount = computed(() => this.users().length);
  readonly hasUsers = computed(() => this.users().length > 0);
  readonly canLoadMore = computed(() => !this.isLoading() && this.hasNextPage());
  readonly completionRatio = computed(() => {
    const totalItems = this.totalItems();

    if (totalItems === 0) {
      return 0;
    }

    return Math.min(100, Math.round((this.loadedItemsCount() / totalItems) * 100));
  });

  constructor(private readonly usersApi: UsersApiService) {}

  async loadInitialPage(): Promise<boolean> {
    if (this.currentPage() > 0 || this.isLoading()) {
      return false;
    }

    return this.loadPage(1);
  }

  async loadNextPage(): Promise<boolean> {
    if (!this.canLoadMore()) {
      return false;
    }

    return this.loadPage(this.currentPage() + 1);
  }

  async retry(): Promise<boolean> {
    if (this.isLoading()) {
      return false;
    }

    const nextPage =
      this.currentPage() === 0 ? 1 : this.currentPage() + (this.hasNextPage() ? 1 : 0);

    if (nextPage === 0 || (!this.hasNextPage() && this.currentPage() > 0)) {
      return false;
    }

    return this.loadPage(nextPage);
  }

  private async loadPage(pageNumber: number): Promise<boolean> {
    if (pageNumber < 1 || this.requestedPages.has(pageNumber)) {
      return false;
    }

    this.requestedPages.add(pageNumber);
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const response = await firstValueFrom(this.usersApi.getUsers(pageNumber, this.pageSize()));
      this.applyResponse(response);
      return true;
    } catch {
      this.requestedPages.delete(pageNumber);
      this.error.set('Could not load users. Check the API and try again.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  private applyResponse(response: PagedResponse<User>): void {
    const mergedUsers = [...this.users(), ...response.items].reduce<User[]>((accumulator, user) => {
      if (accumulator.some((existingUser) => existingUser.id === user.id)) {
        return accumulator;
      }

      accumulator.push(user);
      return accumulator;
    }, []);

    this.users.set(mergedUsers);
    this.currentPage.set(response.pageNumber);
    this.pageSize.set(response.pageSize);
    this.totalItems.set(response.totalItems);
    this.totalPages.set(response.totalPages);
    this.hasNextPage.set(response.hasNextPage && response.items.length > 0);
  }
}
