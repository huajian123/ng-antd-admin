import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

/**
 * 将可信 HTML 交给 Angular innerHtml 渲染。
 *
 * 注意：该管道会绕过 XSS 清理，只允许用于系统内部模板或已消毒的内容；
 * 用户输入、富文本入库内容不要直接经过这里。
 */
@Pipe({
  name: 'htmlPipe'
})
export class HtmlPipe implements PipeTransform {
  private domSanitizer = inject(DomSanitizer);

  transform(value: NzSafeAny): NzSafeAny {
    return this.domSanitizer.bypassSecurityTrustHtml(value);
  }
}
