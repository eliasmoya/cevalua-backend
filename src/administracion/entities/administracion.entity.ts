import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Curso } from '../../cursos/entities/curso.entity';

@Entity('Egresos')
export class AdministracionEgresos {
  @PrimaryGeneratedColumn()
  id: number;
  @Column('float')
  monto: number;
  @Column('date', { default: new Date() })
  fecha: Date;
  @Column('text')
  concepto: string;
}
