import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateAdministracionDto } from './dto/create-administracion.dto';
import { UpdateAdministracionDto } from './dto/update-administracion.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AdministracionEgresos } from './entities/administracion.entity';
import {
  PagoCurso,
  PagoExamen,
  PagoCertificacion,
} from '../participantes/entities/participante.entity';

@Injectable()
export class AdministracionService {
  private readonly logger = new Logger('ParticipanteService');

  constructor(
    @InjectRepository(AdministracionEgresos)
    private readonly administracionEgresosRepository: Repository<AdministracionEgresos>,
    @InjectRepository(PagoCurso)
    private readonly pagoCursoRepository: Repository<PagoCurso>,
    @InjectRepository(PagoExamen)
    private readonly pagoExamenRepository: Repository<PagoExamen>,
    @InjectRepository(PagoCertificacion)
    private readonly pagoCertificacionRepository: Repository<PagoCertificacion>,
    private readonly dataSource: DataSource,
  ) {}

  create(createAdministracionDto: CreateAdministracionDto) {
    try {
      const administracion = this.administracionEgresosRepository.create(
        createAdministracionDto,
      );
      return this.administracionEgresosRepository.save(administracion);
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAll(anio: number) {
    try {
      const detallesEgresos = await this.administracionEgresosRepository
        .createQueryBuilder('egreso')
        .select('egreso.id', 'id')
        .addSelect('egreso.monto', 'monto')
        .addSelect('egreso.fecha', 'fecha')
        .addSelect('egreso.concepto', 'concepto')
        .where('EXTRACT(YEAR FROM egreso.fecha) = :anio', { anio })
        .orderBy('egreso.fecha', 'ASC')
        .getRawMany();

      const egresosPorMes = detallesEgresos.reduce((acc, egreso) => {
        const mes = egreso.fecha.getMonth() + 1;
        const clave = `${anio}-${mes.toString().padStart(2, '0')}`;

        if (!acc[clave]) {
          acc[clave] = {
            mes: mes.toString(),
            anio: anio.toString(),
            detalles: [],
            totalEgresosDelMes: 0,
          };
        }

        acc[clave].detalles.push({
          id: egreso.id,
          monto: parseFloat(egreso.monto),
          fecha: egreso.fecha,
          concepto: egreso.concepto,
        });

        acc[clave].totalEgresosDelMes += parseFloat(egreso.monto);

        return acc;
      }, {});

      return Object.values(egresosPorMes).sort(
        (a: any, b: any) => parseInt(a.mes) - parseInt(b.mes),
      );
    } catch (error) {
      this.handleException(error);
    }
  }

  findOne(id: number) {
    try {
      const administracionEgresos =
        this.administracionEgresosRepository.findOne({
          where: { id },
        });
      if (!administracionEgresos) {
        throw new BadRequestException('Egreso no encontrado');
      }
      return administracionEgresos;
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateAdministracionDto: UpdateAdministracionDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const egreso = await this.administracionEgresosRepository.preload({
        id,
        ...updateAdministracionDto,
      });
      if (!egreso) {
        throw new BadRequestException('Egreso no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(egreso);
      await queryRunner.commitTransaction();
      return egreso;
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  async remove(id: number) {
    try {
      const participante = this.administracionEgresosRepository.findOneBy({
        id,
      });
      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }
      await this.administracionEgresosRepository.delete({ id });
      return { message: `Egreso #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  async getIngresos(anio: number) {
    try {
      const ingresosCursos = await this.pagoCursoRepository
        .createQueryBuilder('pagoCurso')
        .select('SUM(pagoCurso.monto)', 'monto')
        .addSelect('EXTRACT(MONTH FROM pagoCurso.fecha)', 'mes')
        .where('EXTRACT(YEAR FROM pagoCurso.fecha) = :anio', { anio })
        .groupBy('mes')
        .orderBy('mes')
        .getRawMany();

      const ingresosExamenes = await this.pagoExamenRepository
        .createQueryBuilder('pagoExamen')
        .select('SUM(pagoExamen.monto)', 'monto')
        .addSelect('EXTRACT(MONTH FROM pagoExamen.fecha)', 'mes')
        .where('EXTRACT(YEAR FROM pagoExamen.fecha) = :anio', { anio })
        .groupBy('mes')
        .orderBy('mes')
        .getRawMany();

      const ingresosCertificaciones = await this.pagoCertificacionRepository
        .createQueryBuilder('pagoCertificacion')
        .select('SUM(pagoCertificacion.monto)', 'monto')
        .addSelect('EXTRACT(MONTH FROM pagoCertificacion.fecha)', 'mes')
        .where('EXTRACT(YEAR FROM pagoCertificacion.fecha) = :anio', { anio })
        .groupBy('mes')
        .orderBy('mes')
        .getRawMany();

      const ingresosPorMes = ingresosCursos.reduce((acc, ingreso) => {
        const clave = `${anio}-${ingreso.mes.toString().padStart(2, '0')}`;
        acc[clave] = {
          mes: ingreso.mes.toString(),
          anio: anio.toString(),
          totalIngresosDelMes: parseFloat(ingreso.monto),
          cursos: [],
        };
        return acc;
      }, {});

      for (const ingreso of ingresosCursos) {
        const clave = `${anio}-${ingreso.mes.toString().padStart(2, '0')}`;
        ingresosPorMes[clave].cursos.push({
          tipo: 'Curso',
          monto: parseFloat(ingreso.monto),
        });
      }

      for (const ingreso of ingresosExamenes) {
        const clave = `${anio}-${ingreso.mes.toString().padStart(2, '0')}`;
        if (!ingresosPorMes[clave]) {
          ingresosPorMes[clave] = {
            mes: ingreso.mes.toString(),
            anio: anio.toString(),
            totalIngresosDelMes: 0,
            cursos: [],
          };
        }
        ingresosPorMes[clave].cursos.push({
          tipo: 'Examen',
          monto: parseFloat(ingreso.monto),
        });
        ingresosPorMes[clave].totalIngresosDelMes += parseFloat(ingreso.monto);
      }

      for (const ingreso of ingresosCertificaciones) {
        const clave = `${anio}-${ingreso.mes.toString().padStart(2, '0')}`;
        if (!ingresosPorMes[clave]) {
          ingresosPorMes[clave] = {
            mes: ingreso.mes.toString(),
            anio: anio.toString(),
            totalIngresosDelMes: 0,
            cursos: [],
          };
        }
        ingresosPorMes[clave].cursos.push({
          tipo: 'Certificación',
          monto: parseFloat(ingreso.monto),
        });
        ingresosPorMes[clave].totalIngresosDelMes += parseFloat(ingreso.monto);
      }

      return Object.values(ingresosPorMes).sort((a: any, b: any) =>
        a.mes.localeCompare(b.mes),
      );
    } catch (error) {
      this.handleException(error);
    }
  }

  async getIngresovsEgreso(anio: number) {
    try {
      const ingresos: any = await this.getIngresos(anio);
      const egresos: any = await this.findAll(anio);

      const utilidadPorMes = ingresos.map((ingreso: any) => {
        const egreso = egresos.find(
          (egreso: any) => egreso.mes === ingreso.mes,
        );
        return {
          mes: ingreso.mes,
          anio: ingreso.anio,
          totalIngresosDelMes: ingreso.totalIngresosDelMes,
          totalEgresosDelMes: egreso?.totalEgresosDelMes || 0,
          utilidad:
            ingreso.totalIngresosDelMes - (egreso?.totalEgresosDelMes || 0),
        };
      });

      utilidadPorMes.sort((a: any, b: any) => a.mes - b.mes);

      return utilidadPorMes;
    } catch (error) {
      this.handleException(error);
    }
  }

  async exportFullDatabase() {
    try {
      const tables = [
        { sheet: 'Sedes', table: 'sedes' },
        { sheet: 'Cursos', table: 'cursos' },
        { sheet: 'Examenes', table: 'examenes' },
        { sheet: 'Certificaciones', table: 'certificaciones' },
        { sheet: 'Participantes', table: 'participantes' },
        { sheet: 'Inscripciones_Cursos', table: 'Cursoparticipante' },
        { sheet: 'Pagos_Cursos', table: 'PagoCurso' },
        { sheet: 'Examenes_Participantes', table: 'ExamenParticipante' },
        { sheet: 'Pagos_Examenes', table: 'PagoExamen' },
        { sheet: 'Certif_Participantes', table: 'CertificacionParticipante' },
        { sheet: 'Pagos_Certificaciones', table: 'PagoCertificacion' },
        { sheet: 'Egresos', table: 'Egresos' },
      ];

      const result: Record<string, any[]> = {};

      for (const item of tables) {
        try {
          const rows = await this.dataSource.query(
            `SELECT * FROM "${item.table}" ORDER BY id ASC`,
          );
          if (rows.length > 0) {
            result[item.sheet] = rows;
          } else {
            const cols = await this.dataSource.query(
              `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`,
              [item.table],
            );
            const emptyTemplate: Record<string, string> = {};
            cols.forEach(
              (c: {
                column_name: string;
                data_type: string;
                is_nullable: string;
              }) => {
                emptyTemplate[c.column_name] =
                  `[${c.data_type}${c.is_nullable === 'NO' ? ' - OBLIGATORIO' : ' - opcional'}]`;
              },
            );
            result[item.sheet] = [emptyTemplate];
          }
        } catch {
          result[item.sheet] = [];
        }
      }

      return result;
    } catch (error) {
      this.handleException(error);
    }
  }

  private handleException(error: any) {
    if (
      (error?.response &&
        error?.response?.statusCode >= 400 &&
        error?.response?.statusCode < 500) ||
      error.code === '23505'
    ) {
      this.logger.error(error?.response?.message || error.detail);
      throw new BadRequestException(error?.response?.message || error.detail);
    }
    this.logger.error(error.detail || error.message);
    throw new InternalServerErrorException(`${error.detail}`);
  }
}