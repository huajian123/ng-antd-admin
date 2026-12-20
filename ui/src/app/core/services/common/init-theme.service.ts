import { DestroyRef, inject, Service } from '@angular/core';

import { StyleThemeModelKey, ThemeOptionsKey } from '@config/constant';
import { StyleTheme, ThemeService } from '@store/common-store/theme.service';

import { WindowService } from './window.service';
/**
 * 应用启动前恢复本地缓存的主题配置。
 * 必须在渲染首屏前执行，避免主题样式出现明显闪烁。
 */
@Service()
export class InitThemeService {
  private themesService = inject(ThemeService);
  private windowServe = inject(WindowService);
  destroyRef = inject(DestroyRef);

  initTheme(): Promise<void> {
    return new Promise(resolve => {
      // 样式主题存的是字符串；完整主题配置存的是 JSON，这里保持原有存储格式。
      const themeStyleCash = this.windowServe.getStorage(StyleThemeModelKey);
      if (themeStyleCash) {
        this.themesService.$themeStyle.set(themeStyleCash as StyleTheme);
      }

      const themeOptionsCash = this.windowServe.getStorage(ThemeOptionsKey);
      if (themeOptionsCash) {
        this.themesService.$themesOptions.set(JSON.parse(themeOptionsCash));
      }
      return resolve();
    });
  }
}
