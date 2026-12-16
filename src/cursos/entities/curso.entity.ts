import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('cursos')
export class Curso {
    @PrimaryGeneratedColumn()
    id: number;
    
    @Column('text', { unique: false })
    nombre: string;
    
    @Column('text')
    descripcion: string;
    
    @Column('text')
    fechaInicio: Date;

    @Column('text')
    fechaFin: Date;
    
    @Column('text')
    horario: string;
    
    @Column('text')
    precio: number;

    @Column('text')
    sede: string;

    @Column('text')
    status: string;

    @Column('text', { nullable: true, default: 'Querétaro'})
    estado: string;
}
