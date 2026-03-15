import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { UsersApiService } from '../../core/services/users-api.service';
import { UserCardComponent } from './user-card.component';
import { USERS_PAGE_VIRTUAL_SCROLL_CONFIG } from './users-page-infinite-scroll.config';
import { UsersListStore } from './users-list.store';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, ScrollingModule, UserCardComponent],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersPageComponent implements OnInit {
  protected readonly store = new UsersListStore(inject(UsersApiService));
  protected readonly virtualScrollConfig = USERS_PAGE_VIRTUAL_SCROLL_CONFIG;
  protected readonly modeName = 'Angular CDK Virtual Scroll';

  async ngOnInit(): Promise<void> {
    await this.store.loadInitialPage();
  }

  protected trackByUserId(index: number, user: { id: number }): number {
    return user.id;
  }

  protected async retry(): Promise<void> {
    await this.store.retry();
  }

  protected async loadMore(): Promise<void> {
    await this.store.loadNextPage();
  }

  protected async onScrolledIndexChange(index: number): Promise<void> {
    if (!this.shouldLoadMore(index)) {
      return;
    }

    await this.loadMore();
  }

  private shouldLoadMore(index: number): boolean {
    const remainingItems = this.store.loadedItemsCount() - index;

    return (
      this.store.hasNextPage() &&
      !this.store.isLoading() &&
      remainingItems <= this.virtualScrollConfig.loadMoreThresholdItems
    );
  }
}
