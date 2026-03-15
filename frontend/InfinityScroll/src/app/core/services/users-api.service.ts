import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { PagedResponse } from '../models/paged-response.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UsersApiService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/v1/users';

  getUsers(pageNumber: number, pageSize: number): Observable<PagedResponse<User>> {
    const params = new HttpParams({
      fromObject: {
        PageNumber: pageNumber,
        PageSize: pageSize,
      },
    });

    return this.http.get<PagedResponse<User>>(this.endpoint, { params });
  }
}
