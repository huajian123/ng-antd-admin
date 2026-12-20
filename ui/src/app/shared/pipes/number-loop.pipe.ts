import { Pipe, PipeTransform } from '@angular/core';

/**
 * 把数字转换为固定长度数组，常用于 @for 渲染指定次数。
 */
@Pipe({
  name: 'numberLoop'
})
export class NumberLoopPipe implements PipeTransform {
  transform(value: number): number[] {
    return Array(value).fill(0);
  }
}
