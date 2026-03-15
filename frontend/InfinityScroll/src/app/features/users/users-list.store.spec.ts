import { of, Subject, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { PagedResponse } from '../../core/models/paged-response.model';
import { User } from '../../core/models/user.model';
import { UsersApiService } from '../../core/services/users-api.service';
import { UsersListStore } from './users-list.store';

function createUsersResponse(
  pageNumber: number,
  totalPages: number,
  totalItems: number,
): PagedResponse<User> {
  const pageSize = 20;
  const startId = (pageNumber - 1) * pageSize + 1;

  return {
    items: Array.from({ length: pageSize }, (_, index) => ({
      id: startId + index,
      imie: `User ${startId + index}`,
      nazwisko: 'Tester',
      wiek: 20 + ((startId + index) % 20),
      adres: `Street ${startId + index}`,
    })),
    pageNumber,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: pageNumber < totalPages,
    hasPreviousPage: pageNumber > 1,
  };
}

describe('UsersListStore', () => {
  it('loads the initial page and exposes pagination metadata', async () => {
    const api = {
      getUsers: vi.fn().mockReturnValue(of(createUsersResponse(1, 25, 500))),
    } as unknown as UsersApiService;

    const store = new UsersListStore(api);
    const didLoad = await store.loadInitialPage();

    expect(didLoad).toBe(true);
    expect(api.getUsers).toHaveBeenCalledWith(1, 20);
    expect(store.loadedItemsCount()).toBe(20);
    expect(store.currentPage()).toBe(1);
    expect(store.totalItems()).toBe(500);
    expect(store.totalPages()).toBe(25);
    expect(store.hasNextPage()).toBe(true);
    expect(store.error()).toBeNull();
  });

  it('blocks duplicate requests while a page is already loading', async () => {
    const pendingResponse$ = new Subject<PagedResponse<User>>();
    const api = {
      getUsers: vi.fn().mockReturnValue(pendingResponse$),
    } as unknown as UsersApiService;

    const store = new UsersListStore(api);
    const firstLoad = store.loadInitialPage();
    const secondLoad = await store.loadInitialPage();

    expect(secondLoad).toBe(false);
    expect(api.getUsers).toHaveBeenCalledTimes(1);

    pendingResponse$.next(createUsersResponse(1, 25, 500));
    pendingResponse$.complete();

    await expect(firstLoad).resolves.toBe(true);
  });

  it('stops loading when the last page has already been reached', async () => {
    const api = {
      getUsers: vi.fn().mockReturnValue(of(createUsersResponse(1, 1, 20))),
    } as unknown as UsersApiService;

    const store = new UsersListStore(api);

    await store.loadInitialPage();
    const didLoad = await store.loadNextPage();

    expect(didLoad).toBe(false);
    expect(api.getUsers).toHaveBeenCalledTimes(1);
    expect(store.hasNextPage()).toBe(false);
  });

  it('allows retrying the same page after a failed request', async () => {
    const api = {
      getUsers: vi
        .fn()
        .mockReturnValueOnce(throwError(() => new Error('network')))
        .mockReturnValueOnce(of(createUsersResponse(1, 25, 500))),
    } as unknown as UsersApiService;

    const store = new UsersListStore(api);

    await expect(store.loadInitialPage()).resolves.toBe(false);
    expect(store.error()).toContain('Could not load users');

    await expect(store.retry()).resolves.toBe(true);
    expect(api.getUsers).toHaveBeenCalledTimes(2);
    expect(store.loadedItemsCount()).toBe(20);
    expect(store.error()).toBeNull();
  });
});
