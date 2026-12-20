import { Directive, inject, ViewContainerRef } from '@angular/core';

/**
 * 只暴露宿主的 ViewContainerRef，组件动态插入逻辑由调用方决定。
 */
@Directive({
  selector: '[appAd]'
})
export class AdDirective {
  viewContainerRef = inject(ViewContainerRef);
}
