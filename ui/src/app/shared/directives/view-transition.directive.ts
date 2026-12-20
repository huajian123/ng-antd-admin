import { Directive, inject, input, computed } from '@angular/core';

import { ViewTransitionService } from '@core/services/common/view-transition.service';

/**
 * 为路由 View Transition 动态分配共享元素名称。
 * 只有当前 transition 的来源或目标 id 匹配时才启用，避免多卡片场景出现错误配对。
 */
@Directive({
  selector: '[appViewTransition]',
  host: { '[style.view-transition-name]': 'viewTransitionName()' }
})
export class ViewTransitionDirective {
  private readonly viewTranistionService = inject(ViewTransitionService);

  readonly name = input.required<string>({ alias: 'appViewTransition' });
  readonly id = input.required<number>();

  protected readonly viewTransitionName = computed(() => {
    const currentTransition = this.viewTranistionService.currentTransition();

    // 从 from/to 两端判断，列表进入详情和详情返回列表都能命中同一个元素。
    const apply = Number(currentTransition?.to.firstChild?.queryParams['id']) === this.id() || Number(currentTransition?.from.firstChild?.queryParams['id']) === this.id();
    return apply ? this.name() : 'none';
  });
}
