import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { UsersApiService } from '../../core/services/users-api.service';
import { InfiniteScrollTriggerDirective } from '../../shared/directives/infinite-scroll-trigger.directive';
import { UserCardComponent } from './user-card.component';
import { USERS_PAGE_CLASSIC_SCROLL_CONFIG } from './users-page-classic-scroll.config';
import { UsersListStore } from './users-list.store';

@Component({
  selector: 'app-users-classic-page',
  standalone: true,
  imports: [CommonModule, UserCardComponent, InfiniteScrollTriggerDirective],
  templateUrl: './users-classic-page.component.html',
  styleUrl: './users-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersClassicPageComponent implements OnInit {
  protected readonly store = new UsersListStore(inject(UsersApiService));
  protected readonly classicScrollConfig = USERS_PAGE_CLASSIC_SCROLL_CONFIG;

  async ngOnInit(): Promise<void> {
    await this.store.loadInitialPage();
  }

  protected trackByUserId(_index: number, user: { id: number }): number {
    return user.id;
  }

  protected async retry(): Promise<void> {
    await this.store.retry();
  }

  protected async loadMore(): Promise<void> {
    await this.store.loadNextPage();
  }
}
