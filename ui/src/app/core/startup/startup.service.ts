import { inject, Service } from '@angular/core';

import { TokenKey, TokenPre } from '@config/constant';
import { LoginInOutService } from '@core/services/common/login-in-out.service';

import { WindowService } from '../services/common/window.service';

/**
 * APP_INITIALIZER 启动任务：如果 session 中已有 token，
 * 在应用渲染前恢复登录态、菜单和用户权限。
 */
@Service()
export class StartupService {
  private loginInOutService = inject(LoginInOutService);
  private windowSer = inject(WindowService);

  load(): Promise<void> {
    // token 由 auth 拦截器负责携带，这里只负责启动时的会话恢复。
    const token = this.windowSer.getSessionStorage(TokenKey)?.replace(TokenPre, '');
    if (token) {
      return this.loginInOutService.loginIn(token);
    }
    return Promise.resolve();
  }
}
