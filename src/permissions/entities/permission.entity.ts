import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ModulePermission } from '../../modules/entities/module.entity';

@Entity()
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  name: string;

  // Relaciona Permission con PermissionModules para manejar permisos CRUD
  @OneToMany(
    () => PermissionModules,
    (permissionModules) => permissionModules.permission,
    { eager: true, cascade: ['insert', 'update', 'remove'] },
  )
  permissionModules: PermissionModules[];
}

@Entity()
export class PermissionModules {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Permission, (permission) => permission.permissionModules)
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;

  @ManyToOne(() => ModulePermission, { eager: true })
  @JoinColumn({ name: 'modulePermissionId' })
  module: ModulePermission;

  @Column({ type: 'bool' })
  read: boolean;

  @Column({ type: 'bool' })
  write: boolean;

  @Column({ type: 'bool' })
  update: boolean;

  @Column({ type: 'bool' })
  delete: boolean;
}
