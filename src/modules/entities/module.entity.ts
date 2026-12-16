import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class ModulePermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column('text', { unique: true })
  name: string;
}
