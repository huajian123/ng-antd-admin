/*
使用方法：
accidentTypeOptions: OptionsInterface[];
this.accidentTypeOptions = [...MapPipe.transformMapToArray(MapSet.accidentType)];
*/

import { DatePipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

export const enum DateFormat {
  Date = 'yyyy-MM-dd',
  DateHour = 'yyyy-MM-dd HH',
  DateTime = 'yyyy-MM-dd HH:mm'
}

export const enum MapKeyType {
  String,
  Number,
  Boolean
}

export const MapSet = {
  sex: {
    0: '女',
    1: '男'
  },
  available: {
    true: '可用',
    false: '禁用'
  },
  isOrNot: {
    true: '是',
    false: '否'
  },
  visible: {
    true: '展示',
    false: '隐藏'
  }
};

export interface MapItem {
  label: string;
  value: NzSafeAny;
}

/**
 * 表格值格式化管道，语法为：value | map:'类型[:参数]'。
 *
 * date 类型走 DatePipe；其余类型从 MapSet 中按字典映射。
 * transformMapToArray 则把同一份字典转成下拉框 options。
 */
@Pipe({
  name: 'map'
})
export class MapPipe implements PipeTransform {
  private datePipe: DatePipe = new DatePipe('en-US');
  private mapObj = MapSet;

  static transformMapToArray(data: NzSafeAny, mapKeyType: MapKeyType = MapKeyType.Number): MapItem[] {
    return Object.keys(data || {}).map(key => {
      // JavaScript 对象 key 会退化为字符串，这里按业务声明的类型还原。
      let value: NzSafeAny;
      switch (mapKeyType) {
        case MapKeyType.Number:
          value = Number(key);
          break;
        case MapKeyType.Boolean:
          value = key === 'true';
          break;
        case MapKeyType.String:
        default:
          value = key;
          break;
      }
      return { value, label: data[key] };
    });
  }

  transform(value: NzSafeAny, arg?: NzSafeAny): NzSafeAny {
    if (arg === undefined) {
      return value;
    }
    let type: string = arg;
    let param = '';

    if (arg.indexOf(':') !== -1) {
      // 支持 map:'date:yyyy-MM-dd' 这种“类型 + 参数”的模板写法。
      type = arg.substring(0, arg.indexOf(':'));
      param = arg.substring(arg.indexOf(':') + 1, arg.length);
    }

    switch (type) {
      case 'date':
        return this.datePipe.transform(value, param);
      default:
        // @ts-ignore
        return this.mapObj[type] ? this.mapObj[type][value] : '';
    }
  }
}
