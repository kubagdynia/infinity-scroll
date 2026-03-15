import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  inject,
  viewChild,
} from '@angular/core';

import { UsersApiService } from '../../core/services/users-api.service';
import { UserCardComponent } from './user-card.component';
import { UsersListStore } from './users-list.store';

const VIEWPORT_FILL_OFFSET = 80;
const RESIZE_DEBOUNCE_MS = 180;

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, UserCardComponent],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersPageComponent implements AfterViewInit, OnDestroy {
  protected readonly store = new UsersListStore(inject(UsersApiService));
  protected readonly sentinel = viewChild<ElementRef<HTMLElement>>('sentinel');

  private readonly platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;
  private resizeDebounceId?: number;
  private isDestroyed = false;

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.observeSentinel();
    window.addEventListener('resize', this.onResize, { passive: true });

    const didLoad = await this.store.loadInitialPage();

    if (didLoad && !this.isDestroyed) {
      this.scheduleViewportEvaluation();
    }
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    this.disconnectObserver();
    this.clearResizeDebounce();

    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.onResize);
    }
  }

  protected trackByUserId(index: number, user: { id: number }): number {
    return user.id;
  }

  protected async retry(): Promise<void> {
    const didLoad = await this.store.retry();

    if (didLoad) {
      this.scheduleViewportEvaluation();
    }
  }

  private observeSentinel(): void {
    const sentinelElement = this.sentinel()?.nativeElement;

    if (!sentinelElement) {
      return;
    }

    this.disconnectObserver();
    this.observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }

        void this.handleIntersection();
      },
      {
        root: null,
        rootMargin: '0px 0px 320px 0px',
        threshold: 0,
      },
    );

    this.observer.observe(sentinelElement);
  }

  private async handleIntersection(): Promise<void> {
    const didLoad = await this.store.loadNextPage();

    if (didLoad && !this.isDestroyed) {
      this.scheduleViewportEvaluation();
    }
  }

  private scheduleViewportEvaluation(): void {
    requestAnimationFrame(() => {
      if (!this.isDestroyed) {
        void this.ensureViewportFilled();
      }
    });
  }

  private async ensureViewportFilled(): Promise<void> {
    if (this.isDestroyed || !this.store.canLoadMore()) {
      return;
    }

    const documentElement = document.documentElement;
    const body = document.body;
    const contentHeight = Math.max(documentElement.scrollHeight, body.scrollHeight);
    const viewportHeight = window.innerHeight;

    if (contentHeight > viewportHeight + VIEWPORT_FILL_OFFSET) {
      return;
    }

    const didLoad = await this.store.loadNextPage();

    if (didLoad && !this.isDestroyed) {
      this.scheduleViewportEvaluation();
    }
  }

  private readonly onResize = (): void => {
    this.clearResizeDebounce();
    this.resizeDebounceId = window.setTimeout(() => {
      if (!this.isDestroyed) {
        void this.ensureViewportFilled();
      }
    }, RESIZE_DEBOUNCE_MS);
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
