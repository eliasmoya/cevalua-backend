import { Curso } from '../../cursos/entities/curso.entity';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('examenes')
export class Examenes {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Curso, (curso) => curso.id, { onDelete: 'CASCADE' })
  curso: Curso;

  @Column('text')
  nombre: string;

  @Column('float')
  precio: number;
}
