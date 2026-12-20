import { computed, Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';

import { UserInfoStoreService } from '@store/common-store/userInfo-store.service';

@Directive({
  selector: '[appAuth]'
})
/**
 * 结构型按钮权限指令。
 * 权限码匹配时创建模板视图，否则清空容器，因此宿主元素不会留在 DOM 中。
 */
export class AuthDirective {
  readonly appAuth = input.required<string>();

  private readonly userInfoService = inject(UserInfoStoreService);
  private readonly templateRef = inject(TemplateRef);
  private readonly viewContainerRef = inject(ViewContainerRef);

  private readonly hasAuth = computed(() => {
    const code = this.appAuth();
    if (!code) return true;
    return this.userInfoService.$userInfo().authCode.includes(code);
  });

  constructor() {
    effect(() => {
      // effect 追踪 authCode 和输入权限码，权限变化后自动重建或移除视图。
      this.hasAuth() ? this.viewContainerRef.createEmbeddedView(this.templateRef) : this.viewContainerRef.clear();
    });
  }
}
