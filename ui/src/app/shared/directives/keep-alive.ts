import { Directive, effect, inject, input, TemplateRef, ViewContainerRef, ViewRef } from '@angular/core';

@Directive({
  selector: '[appKeepAlive]'
})
/**
 * 手动保留嵌入式视图。
 * false 时只 detach 不销毁，再次置 true 会复用同一个 ViewRef。
 */
export class KeepAlive {
  readonly appKeepAlive = input.required<boolean>();

  constructor() {
    const templateRef = inject(TemplateRef);
    const viewContainerRef = inject(ViewContainerRef);

    let viewRef: ViewRef;

    effect(() => {
      if (this.appKeepAlive()) {
        // ??= 确保视图只在第一次启用时创建，后续只是重新插入容器。
        viewRef ??= templateRef.createEmbeddedView(viewContainerRef);
        viewContainerRef.insert(viewRef);
      } else {
        viewContainerRef.detach();
      }
    });
  }
}
