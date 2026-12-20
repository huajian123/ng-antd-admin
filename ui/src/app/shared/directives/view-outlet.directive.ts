import { ComponentRef, Directive, Type, ViewContainerRef, TemplateRef, inject, input, effect, ChangeDetectorRef } from '@angular/core';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

/*<ng-container *viewOutlet="counterComponent; context: { count: count, from: 'Component' }"></ng-container>

<ng-container *viewOutlet="counter; context: { count: count, from: 'Template' }"></ng-container>

  <ng-template #counter let-count="count" let-from="from">
  <p>{{ count }}</p>
<p>{{ from }}</p>
</ng-template>*/

/**
 * 视图 Outlet 组件，取代 NgComponentOutlet 和 NgTemplateOutlet
 *
 * TemplateRef 走嵌入式视图 context；组件则把 context 展开到实例属性。
 * 两者互斥，由 viewOutlet 的实际类型决定渲染方式。
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[viewOutlet]'
})
export class ViewOutletDirective {
  private componentRef: ComponentRef<NzSafeAny> | undefined;

  /**
   * 组件或者模板 TemplateRef
   */
  readonly viewOutlet = input<Type<NzSafeAny> | TemplateRef<NzSafeAny> | null>(null);

  /**
   * 组件和模板上下文传递数据
   */
  readonly viewOutletContext = input<NzSafeAny>();

  private readonly viewContainerRef = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      const outlet = this.viewOutlet();
      const context = this.viewOutletContext();
      const { viewContainerRef } = this;

      viewContainerRef.clear();
      this.componentRef = undefined;

      // clear 后短路返回，可处理 outlet 从组件/模板切换为 null 的卸载场景。
      if (!outlet) return;

      if (outlet instanceof TemplateRef) {
        viewContainerRef.createEmbeddedView(outlet, context);
      } else {
        this.componentRef = viewContainerRef.createComponent(outlet, {
          index: viewContainerRef.length
        });
        if (context) {
          this.updateContext(this.componentRef.instance, context);
          this.componentRef.injector.get(ChangeDetectorRef).markForCheck();
        }
      }
    });
  }

  private updateContext(instance: NzSafeAny, context: NzSafeAny): void {
    // 组件没有模板 context 机制，这里按属性名直接赋值，并手动触发变更检测。
    Object.keys(context).forEach(key => {
      instance[key] = context[key];
    });
  }
}
