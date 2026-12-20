import { computed, inject, Service, DOCUMENT } from '@angular/core';

import { StyleTheme, ThemeService } from '@store/common-store/theme.service';

/**
 * 主题皮肤加载器。
 *
 * Angular 构建会为每个主题生成独立 CSS；本服务只加载当前主题，
 * 并移除其它主题的 link，避免多套主题变量同时生效。
 */
@Service()
export class ThemeSkinService {
  private readonly doc = inject(DOCUMENT);
  private readonly themesService = inject(ThemeService);
  private $currentStyleTheme = computed(() => this.themesService.$themeStyle());

  /**
   * 旧主题通常还在动画或过渡中，延迟一帧移除可减少切换时的视觉跳动。
   */
  removeUnusedTheme(theme: StyleTheme): void {
    const removedThemeStyle = this.doc.getElementById(theme);
    if (removedThemeStyle) {
      this.doc.documentElement.classList.remove(theme);
      this.doc.head.removeChild(removedThemeStyle);
    }
  }

  private loadCss(href: string, id: string): Promise<Event> {
    return new Promise((resolve, reject) => {
      const style = this.doc.createElement('link');
      style.rel = 'stylesheet';
      style.href = href;
      style.id = id;
      style.onload = resolve;
      style.onerror = reject;
      this.doc.head.append(style);
    });
  }

  public loadTheme(isFirstLoad = true): Promise<Event> {
    const theme = this.$currentStyleTheme();
    if (isFirstLoad) {
      // 首次加载先加 class，让基础变量和背景色尽快生效，再等待 CSS 加载完成。
      this.doc.documentElement.classList.add(theme);
    }
    return new Promise<Event>((resolve, reject) => {
      this.loadCss(`${theme}.css`, theme).then(
        e => {
          if (!isFirstLoad) {
            // 非首次切换时，等新 CSS 可用后再挂 class，降低新旧主题交接的空窗。
            this.doc.documentElement.classList.add(theme);
          }
          (['default', 'aliyun', 'compact', 'dark'] as StyleTheme[])
            .filter(item => item !== this.$currentStyleTheme())
            .forEach(item => {
              setTimeout(() => {
                this.removeUnusedTheme(item as StyleTheme);
              }, 1);
            });

          resolve(e);
        },
        e => reject(e)
      );
    });
  }

  public toggleTheme(): Promise<Event> {
    return this.loadTheme(false);
  }
}
