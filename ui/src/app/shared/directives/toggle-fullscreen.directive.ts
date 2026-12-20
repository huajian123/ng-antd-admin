import { Directive, inject } from '@angular/core';

import { FullscreenService } from '@core/services/common/fullscreen.service';

/**
 * 点击宿主切换全屏，并直接暴露全局 fullscreen signal 供模板读取。
 */
@Directive({
  selector: '[appToggleFullscreen]',
  exportAs: 'appToggleFullscreen',
  host: {
    '(click)': 'onClick()'
  }
})
export class ToggleFullscreenDirective {
  private readonly fullscreenService = inject(FullscreenService);
  readonly isFullscreenFlag = this.fullscreenService.isFullscreen;

  onClick(): void {
    this.fullscreenService.toggle();
  }
}
