import { BreakpointObserver } from '@angular/cdk/layout';
import { DestroyRef, Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/**
 * 媒体查询控制模板渲染：视口小于指定宽度时移除视图，恢复宽度后重新创建。
 */
@Directive({
  selector: '[appScreenLessHidden]'
})
export class ScreenLessHiddenDirective {
  readonly appScreenLessHidden = input('', { transform: appendPx });

  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly templateRef = inject(TemplateRef);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    effect(onCleanup => {
      // input 变化时重建 BreakpointObserver 订阅，保证查询条件和配置同步。
      const query = `(max-width: ${this.appScreenLessHidden()})`;
      const sub = this.breakpointObserver
        .observe([query])
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(result => {
          result.matches ? this.viewContainerRef.clear() : this.viewContainerRef.createEmbeddedView(this.templateRef);
        });
      onCleanup(() => sub.unsubscribe());
    });
  }
}

function appendPx(value: number): string {
  return `${value}px`;
}
