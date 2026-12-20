import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';

import { JwtHelperService } from '@auth0/angular-jwt';
import { AccountService } from '@services/system/account.service';

export interface UserInfo {
  userName: string;
  userId: number;
  authCode: string[];
}

/**
 * 当前用户信息 store。
 * token 只提供用户名和 userId；按钮权限码通过独立接口加载后写入 signal。
 */
@Service()
export class UserInfoStoreService {
  $userInfo = signal<UserInfo>({ userId: -1, userName: '', authCode: [] });

  userService = inject(AccountService);

  parsToken(token: string): UserInfo {
    const helper = new JwtHelperService();
    try {
      // sub 是 JWT 的标准用户 ID 字段；解析失败时返回匿名用户，交给路由守卫拦截。
      const { userName, sub } = helper.decodeToken(token);
      return {
        userId: sub,
        userName,
        authCode: []
      };
    } catch (e) {
      return {
        userId: -1,
        userName: '',
        authCode: []
      };
    }
  }

  getUserAuthCodeByUserId(userId: number): Observable<string[]> {
    return this.userService.getAccountAuthCode(userId);
  }
}
