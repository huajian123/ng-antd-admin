import { DestroyRef, inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { TranslateService } from '@ngx-translate/core';

/**
 * 路由标题策略：将 route data 中的 title key 翻译为浏览器标题。
 * 同时记录最近一次路由快照，语言切换后可以立即重算当前标题。
 */
@Service({ autoProvided: false })
export class CustomPageTitleResolverService extends TitleStrategy {
  readonly title = inject(Title);
  private translate = inject(TranslateService);
  private destroyRef = inject(DestroyRef);
  private lastRouterState: RouterStateSnapshot | null = null;

  constructor() {
    super();
    this.translate.onLangChange.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      // 标题 key 依赖当前路由，语言包加载完成后需要用旧快照重新翻译。
      if (this.lastRouterState) {
        this.updateTitle(this.lastRouterState);
      }
    });
  }

  override updateTitle(routerState: RouterStateSnapshot): void {
    this.lastRouterState = routerState;
    const titleKey = this.buildTitle(routerState);
    if (titleKey !== undefined) {
      const title = this.translate.instant(titleKey) || titleKey;
      this.title.setTitle(`${title} - Ant Design`);
    }
  }
}
