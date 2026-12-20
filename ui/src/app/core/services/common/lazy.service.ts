import { inject, Service, DOCUMENT } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, share } from 'rxjs/operators';

import type { NzSafeAny } from 'ng-zorro-antd/core/types';

export interface LazyResult {
  path: string;
  status: 'ok' | 'error' | 'loading';
  error?: NzSafeAny;
}
/*https://netbasal.com/loading-external-libraries-on-demand-in-angular-9dad45701801*/
// 使用方式：
// this.lazy.load(["https://unpkg.com/driver.js/dist/driver.min.js", "https://unpkg.com/driver.js/dist/driver.min.css"]).then(() => {

/**
 * 延迟加载资源（js 或 css）服务
 *
 * `list` 记录 URL 是否已经插入 DOM，`cached` 保存上次加载结果；
 * `change` 主要给需要监听第三方资源加载状态的组件使用。
 */
@Service()
export class LazyService {
  private list: Record<string, boolean> = {};
  private cached: Record<string, LazyResult> = {};
  private _notify: BehaviorSubject<LazyResult[]> = new BehaviorSubject<LazyResult[]>([]);
  private readonly doc = inject(DOCUMENT);

  get change(): Observable<LazyResult[]> {
    return this._notify.asObservable().pipe(
      share(),
      filter(ls => ls.length !== 0)
    );
  }

  clear(): void {
    this.list = {};
    this.cached = {};
  }

  load(paths: string | string[]): Promise<LazyResult[]> {
    if (!Array.isArray(paths)) {
      paths = [paths];
    }

    const promises: Array<Promise<LazyResult>> = [];
    paths.forEach(path => {
      // 第三方库通常按扩展名区分脚本和样式，未识别扩展名按样式处理。
      if (path.endsWith('.js')) {
        promises.push(this.loadScript(path));
      } else {
        promises.push(this.loadStyle(path));
      }
    });

    return Promise.all(promises).then(res => {
      this._notify.next(res);
      return Promise.resolve(res);
    });
  }

  loadScript(path: string, innerContent?: string): Promise<LazyResult> {
    return new Promise(resolve => {
      // 同一路径只允许插入一个 script，重复加载直接复用缓存结果。
      if (this.list[path] === true) {
        resolve({ ...this.cached[path], status: 'loading' });
        return;
      }

      this.list[path] = true;
      const onSuccess = (item: LazyResult): void => {
        this.cached[path] = item;
        resolve(item);
        this._notify.next([item]);
      };

      const node = this.doc.createElement('script') as NzSafeAny;
      node.type = 'text/javascript';
      node.src = path;
      node.charset = 'utf-8';
      if (innerContent) {
        node.innerHTML = innerContent;
      }
      if (node.readyState) {
        // 兼容IE旧浏览器的 readyState 加载事件。
        node.onreadystatechange = () => {
          if (node.readyState === 'loaded' || node.readyState === 'complete') {
            node.onreadystatechange = null;
            onSuccess({
              path,
              status: 'ok'
            });
          }
        };
      } else {
        node.onload = () =>
          onSuccess({
            path,
            status: 'ok'
          });
      }
      node.onerror = (error: NzSafeAny) =>
        onSuccess({
          path,
          status: 'error',
          error
        });
      this.doc.getElementsByTagName('head')[0].appendChild(node);
    });
  }

  loadStyle(path: string, rel = 'stylesheet', innerContent?: string): Promise<LazyResult> {
    return new Promise(resolve => {
      // link 没有 script 那样可靠的跨浏览器 load/error 事件，这里插入后视为完成。
      if (this.list[path] === true) {
        resolve(this.cached[path]);
        return;
      }

      this.list[path] = true;

      const node = this.doc.createElement('link') as HTMLLinkElement;
      node.rel = rel;
      node.type = 'text/css';
      node.href = path;
      if (innerContent) {
        node.innerHTML = innerContent;
      }
      this.doc.getElementsByTagName('head')[0].appendChild(node);
      const item: LazyResult = {
        path,
        status: 'ok'
      };
      this.cached[path] = item;
      resolve(item);
    });
  }
}
