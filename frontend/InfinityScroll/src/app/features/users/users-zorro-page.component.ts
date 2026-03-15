import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { UsersApiService } from '../../core/services/users-api.service';
import { InfiniteScrollTriggerDirective } from '../../shared/directives/infinite-scroll-trigger.directive';
import { USERS_PAGE_CLASSIC_SCROLL_CONFIG } from './users-page-classic-scroll.config';
import { UsersListStore } from './users-list.store';

@Component({
  selector: 'app-users-zorro-page',
  standalone: true,
  imports: [
    CommonModule,
    InfiniteScrollTriggerDirective,
    NzButtonModule,
    NzCardModule,
    NzEmptyModule,
    NzSkeletonModule,
    NzSpinModule,
    NzTagModule,
  ],
  templateUrl: './users-zorro-page.component.html',
  styleUrl: './users-zorro-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersZorroPageComponent implements OnInit {
  protected readonly store = new UsersListStore(inject(UsersApiService));
  protected readonly zorroScrollConfig = USERS_PAGE_CLASSIC_SCROLL_CONFIG;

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
