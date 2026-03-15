import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  effect,
  inject,
  input,
  output,
} from '@angular/core';

@Directive({
  selector: '[appInfiniteScrollTrigger]',
  standalone: true,
})
export class InfiniteScrollTriggerDirective implements AfterViewInit, OnDestroy {
  readonly active = input(false, { alias: 'appInfiniteScrollTrigger' });
  readonly canLoadMore = input(true, { alias: 'infiniteScrollCanLoadMore' });
  readonly isLoading = input(false, { alias: 'infiniteScrollIsLoading' });
  readonly contentVersion = input(0, { alias: 'infiniteScrollContentVersion' });
  readonly viewportFillOffset = input.required<number>({
    alias: 'infiniteScrollViewportFillOffset',
  });
  readonly resizeDebounceMs = input.required<number>({
    alias: 'infiniteScrollResizeDebounceMs',
  });
  readonly prefetchOffset = input.required<number>({
    alias: 'infiniteScrollPrefetchOffset',
  });
  readonly loadMore = output<void>({ alias: 'infiniteScrollLoadMore' });

  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;
  private resizeDebounceId?: number;
  private isDestroyed = false;
  private hasViewInitialized = false;

  constructor() {
    effect(() => {
      const isActive = this.active();
      const isLoading = this.isLoading();
      const canLoadMore = this.canLoadMore();
      this.contentVersion();

      if (!this.canEvaluateViewport(isActive, isLoading, canLoadMore)) {
        return;
      }

      this.scheduleViewportEvaluation();
    });

    effect(() => {
      const prefetchOffset = this.prefetchOffset();

      if (!this.canConfigureObserver()) {
        return;
      }

      this.observeHost(prefetchOffset);
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.hasViewInitialized = true;
    window.addEventListener('resize', this.onResize, { passive: true });
    this.observeHost(this.prefetchOffset());
    this.scheduleViewportEvaluation();
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    this.disconnectObserver();
    this.clearResizeDebounce();

    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.onResize);
    }
  }

  private canEvaluateViewport(
    isActive: boolean,
    isLoading: boolean,
    canLoadMore: boolean,
  ): boolean {
    return (
      this.hasViewInitialized &&
      !this.isDestroyed &&
      isPlatformBrowser(this.platformId) &&
      isActive &&
      !isLoading &&
      canLoadMore
    );
  }

  private canConfigureObserver(): boolean {
    return this.hasViewInitialized && !this.isDestroyed && isPlatformBrowser(this.platformId);
  }

  private observeHost(prefetchOffset: number): void {
    this.disconnectObserver();
    this.observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }

        this.requestLoadMore();
      },
      {
        root: null,
        rootMargin: `0px 0px ${prefetchOffset}px 0px`,
        threshold: 0,
      },
    );

    this.observer.observe(this.hostElement.nativeElement);
  }

  private requestLoadMore(): void {
    if (this.isDestroyed || !this.active() || this.isLoading() || !this.canLoadMore()) {
      return;
    }

    this.loadMore.emit();
  }

  private scheduleViewportEvaluation(): void {
    requestAnimationFrame(() => {
      if (!this.isDestroyed) {
        this.ensureViewportFilled();
      }
    });
  }

  private ensureViewportFilled(): void {
    if (!this.active() || this.isLoading() || !this.canLoadMore()) {
      return;
    }

    const documentElement = document.documentElement;
    const body = document.body;
    const contentHeight = Math.max(documentElement.scrollHeight, body.scrollHeight);
    const viewportHeight = window.innerHeight;

    if (contentHeight > viewportHeight + this.viewportFillOffset()) {
      return;
    }

    this.requestLoadMore();
  }

  private readonly onResize = (): void => {
    this.clearResizeDebounce();
    this.resizeDebounceId = window.setTimeout(() => {
      if (!this.isDestroyed) {
        this.ensureViewportFilled();
      }
    }, this.resizeDebounceMs());
  };

  private disconnectObserver(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private clearResizeDebounce(): void {
    if (this.resizeDebounceId !== undefined) {
      window.clearTimeout(this.resizeDebounceId);
      this.resizeDebounceId = undefined;
    }
  }
}
