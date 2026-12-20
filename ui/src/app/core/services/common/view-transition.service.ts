import { Service, signal } from '@angular/core';
import { ViewTransitionInfo } from '@angular/router';

/**
 * 保存 Angular Router 当前触发的 View Transition 信息。
 * 路由钩子写入，`appViewTransition` 指令读取，用于判断哪些元素参与共享动画。
 */
@Service()
export class ViewTransitionService {
  currentTransition = signal<ViewTransitionInfo | null>(null);
}
