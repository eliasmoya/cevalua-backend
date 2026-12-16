import { Curso } from 'src/cursos/entities/curso.entity';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('certificaciones')
export class Certificaciones {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Curso, (curso) => curso.id, { onDelete: 'CASCADE', nullable: true })
  curso: Curso;

  @Column('text')
  nombre: string;

  @Column('float')
  precio: number;

  @Column('text', { nullable: true })
  cursoPasado: string;
}
