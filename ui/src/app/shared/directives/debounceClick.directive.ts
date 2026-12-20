import { Directive, effect, input, numberAttribute, output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

/**
 * 防抖点击指令：拦截宿主原生 click，再由 debounceClick 输出防抖后的事件。
 */
@Directive({
  selector: '[appDebounceClick]',
  host: {
    '(click)': 'clickEvent($event)'
  }
})
export class DebounceClickDirective {
  readonly debounceTime = input(500, { transform: numberAttribute });
  readonly debounceClick = output<NzSafeAny>();

  private clicks = new Subject<NzSafeAny>();

  constructor() {
    effect(onCleanup => {
      // debounceTime 是 signal input，输入变化时重建流并清理旧订阅。
      const sub = this.clicks.pipe(debounceTime(this.debounceTime())).subscribe(e => this.debounceClick.emit(e));
      onCleanup(() => sub.unsubscribe());
    });
  }

  clickEvent(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.clicks.next(event);
  }
}
