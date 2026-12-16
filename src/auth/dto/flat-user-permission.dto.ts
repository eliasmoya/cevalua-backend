export class FlatPermissionModuleDto {
  id: string;
  read: boolean;
  write: boolean;
  update: boolean;
  delete: boolean;
  moduleId: string;
  moduleName: string;
}

export class FlatPermissionDto {
  id: string;
  name: string;
  permissionModules: FlatPermissionModuleDto[];
}

export class FlatUserPermissionsDto {
  id: string;
  username: string;
  permissions: FlatPermissionDto[];
}
