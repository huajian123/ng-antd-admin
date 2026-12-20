import { Directive, ElementRef, inject, Renderer2 } from '@angular/core';

/**
 * 鼠标移入时显示宿主元素的最后一个子节点。
 * 适用于隐藏表格行内操作按钮这类“父元素承载 hover、子元素显示”的场景。
 */
@Directive({
  selector: '[appMouseHoverShow]',
  host: {
    '(mouseover)': 'onMouseenter()',
    '(mouseout)': 'onMouseLeave()'
  }
})
export class MouseHoverShowDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  onMouseenter(): void {
    this.mouse('inline');
  }

  onMouseLeave(): void {
    this.mouse('none');
  }

  private mouse(dis: string): void {
    // 约定最后一个子节点是待显示内容；若宿主有额外尾部节点需避免使用本指令。
    this.renderer.setStyle(this.el.nativeElement.lastChild, 'display', dis);
  }
}
