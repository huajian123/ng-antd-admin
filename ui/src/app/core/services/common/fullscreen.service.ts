import { isPlatformBrowser } from '@angular/common';
import { inject, Service, PLATFORM_ID, DOCUMENT, signal } from '@angular/core';

/**
 * 浏览器全屏 API 的统一封装。
 * 通过 signal 同步全屏状态，并屏蔽 SSR 环境和浏览器不支持全屏的情况。
 */
@Service()
export class FullscreenService {
  private readonly isBrowser: boolean;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);

  readonly isFullscreen = signal(false);

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      // 全屏可能由 ESC、浏览器控件或代码退出，统一监听 fullscreenchange 保持状态准确。
      this.doc.addEventListener('fullscreenchange', () => {
        this.isFullscreen.set(!!this.doc.fullscreenElement);
      });
    }
  }

  get isEnabled(): boolean {
    return this.isBrowser && !!this.doc.fullscreenEnabled;
  }

  toggle(element?: Element): void {
    if (!this.isEnabled) return;
    if (this.doc.fullscreenElement) {
      this.exit();
    } else {
      this.request(element);
    }
  }

  request(element?: Element): void {
    if (!this.isEnabled) return; // 1. 检查浏览器是否支持全屏
    const target = element || this.doc.documentElement; // 2. 确定要全屏的目标元素
    target.requestFullscreen?.();
  }

  exit(): void {
    if (!this.isEnabled || !this.doc.fullscreenElement) return;
    this.doc.exitFullscreen?.();
  }
}
