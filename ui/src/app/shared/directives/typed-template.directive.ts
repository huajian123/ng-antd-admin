import { Directive, input, TemplateRef } from '@angular/core';
import { AbstractControl } from '@angular/forms';

import { Menu } from '@core/services/types';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

/**
 * 响应式表单 `nz-form-control` 的 `[nzErrorTip]` 模板上下文。
 *
 * Zorro 会把当前 `AbstractControl` 传给模板的 `$implicit`。这里只声明模板
 * 实际依赖的 `hasError` 和 `errors` 结构，避免把 `errors` 错误地声明成必填对象。
 */
export interface FormControlErrorTemplateContext {
  hasError(errorCode: string): boolean;
  readonly errors: { message?: NzSafeAny } & NonNullable<AbstractControl['errors']>;
}

/**
 * `nz-table` 的 `[nzShowTotal]` 模板上下文。
 *
 * `range` 是当前页数据范围；`total` 只暴露在 `$implicit` 上，
 * 因此模板应写 `let-total`，不要写 `let-total="total"`。
 */
export interface PaginationTotalTemplateContext {
  readonly $implicit: number;
  readonly range: [number, number];
}

/**
 * 角色权限树中单个菜单/按钮节点的类型。
 *
 * `level` 是前端工具函数展开树时补充的字段；`isOpen` 和 `checked`
 * 是设置权限页面维护的展开、选中状态。
 */
export type PermissionTemplateNode = Menu & {
  isOpen?: boolean;
  checked?: boolean;
  level: number;
};

/**
 * `nz-steps` 的 `[nzProgressDot]` 模板上下文。
 *
 * `dot` 是步骤点默认模板；`index` 是步骤索引；`status` 是当前步骤状态。
 */
export interface ProgressTemplateContext {
  readonly $implicit: TemplateRef<void>;
  readonly index: number;
  readonly status: string;
}

/**
 * 用于：`$implicit` 本身就是一个数组的模板。
 *
 * 典型场景是导航菜单这种通过 `ngTemplateOutlet` 传入菜单数组的模板：
 * ```html
 * <ng-template #menuTpl [appTypedCollection]="menus()" let-menus>
 *   {{ menus[0].menuName }}
 * </ng-template>
 * ```
 *
 * `[appTypedCollection]` 只用于让编译器从绑定的数组推断 `T[]`，它不是模板数据源。
 * 如果 `let-xxx` 拿到的是数组中的一个元素，请改用 `appTypedImplicitItem`。
 */
@Directive({
  selector: 'ng-template[appTypedCollection]'
})
export class TypedCollectionTemplateDirective<T> {
  readonly appTypedCollection = input.required<T[]>();

  static ngTemplateContextGuard<T>(dir: TypedCollectionTemplateDirective<T>, ctx: unknown): ctx is { $implicit: T[] } {
    return true;
  }
}

/**
 * 用于：响应式表单 `nz-form-control` 的 `[nzErrorTip]` 模板。
 *
 * 当错误提示是模板，并且模板内需要读取当前控件时使用：
 * ```html
 * <ng-template #errorTpl let-control appReactiveFormControlError>
 *   @if (control.hasError('required')) {
 *     必填项
 *   }
 * </ng-template>
 * ```
 *
 * 如果 `[nzErrorTip]` 直接传字符串，不需要这个指令；`[(ngModel)]` 场景也不要使用。
 */
@Directive({
  selector: 'ng-template[appReactiveFormControlError]'
})
export class ReactiveFormControlErrorTemplateDirective {
  static ngTemplateContextGuard(_dir: ReactiveFormControlErrorTemplateDirective, ctx: unknown): ctx is { $implicit: FormControlErrorTemplateContext } {
    return true;
  }
}

/**
 * 用于：`nz-table` 的 `[nzShowTotal]` 分页汇总模板。
 *
 * 在 `app-ant-table`、`app-tree-table` 的内置分页模板中使用：
 * ```html
 * <ng-template #rangeTemplate appPaginationTotal let-range="range" let-total>
 *   {{ range[0] }}-{{ range[1] }} 共 {{ total }} 条
 * </ng-template>
 * ```
 *
 * 只有模板同时展示范围和总数时才需要；普通表格页不需要手动添加。
 */
@Directive({
  selector: 'ng-template[appPaginationTotal]'
})
export class PaginationTotalTemplateDirective {
  static ngTemplateContextGuard(_dir: PaginationTotalTemplateDirective, ctx: unknown): ctx is PaginationTotalTemplateContext {
    return true;
  }
}

/**
 * 用于：`$implicit` 是数组中单个元素的模板。
 *
 * 典型场景是 `nz-list` 的 `[nzRenderItem]`：
 * ```html
 * <ng-template #itemTpl [appTypedImplicitItem]="products()" let-product>
 *   {{ product.name }}
 * </ng-template>
 * ```
 *
 * 绑定的数组只用于推断元素类型；实际渲染的 item 由 `nz-list` 传入。
 */
@Directive({
  selector: 'ng-template[appTypedImplicitItem]'
})
export class TypedImplicitItemTemplateDirective<T> {
  readonly appTypedImplicitItem = input.required<T[]>();

  static ngTemplateContextGuard<T>(
    dir: TypedImplicitItemTemplateDirective<T>,
    ctx: unknown
  ): ctx is { $implicit: T; index: number } {
    return true;
  }
}

/**
 * 用于：`nz-select` 的 `[nzMaxTagPlaceholder]` 模板。
 *
 * 多选模式下标签过多时，Zorro 会把当前已选列表传给模板：
 * ```html
 * <ng-template #tagPlaceHolder appSelectedList let-selectedList>
 *   以及更多{{ selectedList.length }}人
 * </ng-template>
 * ```
 *
 * 该上下文由组件内部创建，当前无法从外部数组精确推断元素类型，因此元素仍为 `NzSafeAny`。
 */
@Directive({
  selector: 'ng-template[appSelectedList]'
})
export class SelectedListTemplateDirective {
  static ngTemplateContextGuard(_dir: SelectedListTemplateDirective, ctx: unknown): ctx is { $implicit: NzSafeAny[] } {
    return true;
  }
}

/**
 * 用于：传给 `app-ant-table` 的 `tdTemplate` 行模板。
 *
 * `AntTableComponent` 渲染单元格时会把行数据展开，并额外放入 `$$dataItem`：
 * `context = { ...row, $$dataItem: row }`。因此模板既能按字段取值，也能拿整行：
 * ```html
 * <ng-template #tpl [appTypedTableItem]="dataList()" let-id="id" let-row="$$dataItem">
 *   {{ id }} / {{ row.name }}
 * </ng-template>
 * ```
 *
 * 只在使用 `app-ant-table` 的自定义列模板时添加；树形表格请勿使用此指令。
 */
@Directive({
  selector: 'ng-template[appTypedTableItem]'
})
export class TypedTableItemTemplateDirective<T> {
  readonly appTypedTableItem = input.required<T[]>();

  static ngTemplateContextGuard<T>(dir: TypedTableItemTemplateDirective<T>, ctx: unknown): ctx is T & { $$dataItem: T } {
    return true;
  }
}

/**
 * 用于：角色管理“设置权限”页面的递归权限模板。
 *
 * 该模板会递归渲染子权限节点，context 固定为：
 * - `$implicit`：子权限数组
 * - `isOpen`：父节点是否展开
 *
 * 示例：
 * ```html
 * <ng-template #permissionTpl appPermission let-childPermissionArray let-isOpen="isOpen">
 *   ...
 * </ng-template>
 * ```
 *
 * 这个指令绑定的是权限树的业务形状，不应挪给普通树或表格模板使用。
 */
@Directive({
  selector: 'ng-template[appPermission]'
})
export class PermissionTemplateDirective {
  static ngTemplateContextGuard(_dir: PermissionTemplateDirective, ctx: unknown): ctx is { $implicit: PermissionTemplateNode[]; isOpen: boolean | undefined } {
    return true;
  }
}

/**
 * 用于：`nz-steps` 的 `[nzProgressDot]` 自定义步骤点模板。
 *
 * 模板内可拿到默认步骤点模板、步骤索引和状态：
 * ```html
 * <ng-template #progressTpl appProgress let-dot let-index="index" let-status="status">
 *   <ng-template [ngTemplateOutlet]="dot"></ng-template>
 * </ng-template>
 * ```
 *
 * 只在自定义步骤点展示时使用；普通 `nz-steps` 不需要添加。
 */
@Directive({
  selector: 'ng-template[appProgress]'
})
export class ProgressTemplateDirective {
  static ngTemplateContextGuard(_dir: ProgressTemplateDirective, ctx: unknown): ctx is ProgressTemplateContext {
    return true;
  }
}
