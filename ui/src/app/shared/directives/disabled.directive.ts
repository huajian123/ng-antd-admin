import { Directive, computed, input } from '@angular/core';

/**
 * 操作文字的状态样式指令，不改变 DOM disabled 属性，只切换启用/禁用样式。
 */
@Directive({
  selector: '[appEnable]',
  host: {
    '[class.operate-text]': 'enable()',
    '[class.operate-text-disabled]': 'disabledStyle()'
  }
})
export class DisabledDirective {
  readonly appEnable = input<boolean>(false);

  readonly enable = computed(() => this.appEnable());
  readonly disabledStyle = computed(() => !this.appEnable());
}
