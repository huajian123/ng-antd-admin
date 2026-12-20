import { HttpResourceRef } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { NzSafeAny } from 'ng-zorro-antd/core/types';

import { PageInfo, SearchCommonVO } from '../../types';
import { BaseHttpService } from '../base-http.service';

/*
 *  权限
 * */
export interface Permission {
  hasChildren: boolean;
  menuName: string;
  code: string;
  fatherId: number;
  id: number;
  menuGrade: number; // 级别
  permissionVo: Permission[];
  isOpen?: boolean; // 是否折叠
  checked: boolean;
}

// 更新权限参数接口
export interface PutPermissionParam {
  permCodes: string[];
  roleId: number;
}

/*
 * 角色
 * */
// 它适合作为新增、编辑、通用角色参数类型。比如新增角色时，确实还没有 id。
export interface Role {
  id?: number;
  roleName: string;
  roleDesc?: string;
}

// RoleListItem 拥有 Role 的所有字段，但额外要求 id 必须存在，
export type RoleListItem = Role & { id: number };

@Service()
export class RoleService {
  http = inject(BaseHttpService);

  getRolesResource(param: () => SearchCommonVO<Role>): HttpResourceRef<PageInfo<RoleListItem>> {
    return this.http.postResource<PageInfo<RoleListItem>>('/role/list', param, { showLoading: true, loadingText: '请求中' });
  }

  public getPermissionById(id: string): Observable<string[]> {
    return this.http.get<string[]>(`/permission/list-role-resources/${id}`);
  }

  public getRolesDetail(id: number): Observable<Role> {
    return this.http.get(`/role/${id}`);
  }

  public addRoles(param: Role): Observable<void> {
    return this.http.post('/role/create', param, { needSuccessInfo: true });
  }

  public delRoles(ids: number[]): Observable<void> {
    return this.http.post('/role/del', { ids }, { needSuccessInfo: true });
  }

  public editRoles(param: Role): Observable<void> {
    return this.http.put('/role/update', param, { needSuccessInfo: true });
  }

  public updatePermission(param: PutPermissionParam): Observable<NzSafeAny> {
    return this.http.post('/permission/assign-role-menu', param);
  }
}
