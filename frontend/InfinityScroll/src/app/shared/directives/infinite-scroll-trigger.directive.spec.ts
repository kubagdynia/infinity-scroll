import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { InfiniteScrollTriggerDirective } from './infinite-scroll-trigger.directive';

type ObserverEntry = Pick<IntersectionObserverEntry, 'isIntersecting'>;

@Component({
  standalone: true,
  imports: [InfiniteScrollTriggerDirective],
  template: `
    <div
      [appInfiniteScrollTrigger]="active"
      [infiniteScrollCanLoadMore]="canLoadMore"
      [infiniteScrollIsLoading]="isLoading"
      [infiniteScrollContentVersion]="contentVersion"
      [infiniteScrollViewportFillOffset]="viewportFillOffset"
      [infiniteScrollResizeDebounceMs]="resizeDebounceMs"
      [infiniteScrollPrefetchOffset]="prefetchOffset"
      (infiniteScrollLoadMore)="handleLoadMore()"
    ></div>
  `,
})
class HostComponent {
  active = false;
  canLoadMore = true;
  isLoading = false;
  contentVersion = 0;
  viewportFillOffset = 80;
  resizeDebounceMs = 180;
  prefetchOffset = 320;
  loadMoreCalls = 0;

  handleLoadMore(): void {
    this.loadMoreCalls += 1;
  }
}

describe('InfiniteScrollTriggerDirective', () => {
  let observerCallback: ((entries: ObserverEntry[]) => void) | undefined;
  const observe = vi.fn();
  const disconnect = vi.fn();

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    observerCallback = undefined;
    observe.mockReset();
    disconnect.mockReset();
  });

  it('emits loadMore when the load-more trigger intersects and the directive is active', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: ObserverEntry[]) => void) {
          observerCallback = callback;
        }

        observe = observe;
        disconnect = disconnect;
      },
    );

    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.active = true;
    fixture.detectChanges();

    observerCallback?.([{ isIntersecting: true }]);

    expect(fixture.componentInstance.loadMoreCalls).toBe(1);
    expect(observe).toHaveBeenCalledTimes(1);
  });

  it('does not emit loadMore when a page is already loading', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: ObserverEntry[]) => void) {
          observerCallback = callback;
        }

        observe = observe;
        disconnect = disconnect;
      },
    );

    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.active = true;
    fixture.componentInstance.isLoading = true;
    fixture.detectChanges();

    observerCallback?.([{ isIntersecting: true }]);

    expect(fixture.componentInstance.loadMoreCalls).toBe(0);
  });
});
