import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sedes')
export class Sede {
    @PrimaryGeneratedColumn()
    id: number;
    
    @Column('text', { unique: true })
    nombre: string;
    
    @Column('text')
    estado: string;
}
