import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  CreateCertificacioneDto,
  CreateCertificadoPagoDto,
  CreateExamenDto,
  CreateExamenPagoDto,
  CreateExamenPanelDto,
  CreateInscripcionDto,
  CreatePagoDto,
  CreateParticipanteDto,
  CreateParticipantesDto,
} from './dto/create-participante.dto';
import { UpdateParticipanteDto } from './dto/update-participante.dto';
import {
  CertificacionParticipante,
  ExamenParticipante,
  PagoCertificacion,
  PagoCurso,
  PagoExamen,
  Participante,
  cursoParticipante,
} from './entities/participante.entity';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { Curso } from '../cursos/entities/curso.entity';
import { Certificaciones } from '../certificaciones/entities/certificacione.entity';
import { Examenes } from '../examenes/entities/examene.entity';

@Injectable()
export class ParticipantesService {
  private readonly logger = new Logger('ParticipanteService');

  constructor(
    @InjectRepository(Participante)
    private readonly participanteRepository: Repository<Participante>,
    @InjectRepository(cursoParticipante)
    private readonly cursoParticipanteRepository: Repository<cursoParticipante>,
    @InjectRepository(PagoCurso)
    private readonly pagoCursoRepository: Repository<PagoCurso>,
    @InjectRepository(ExamenParticipante)
    private readonly examenParticipanteRepository: Repository<ExamenParticipante>,
    @InjectRepository(PagoExamen)
    private readonly pagoExamenRepository: Repository<PagoExamen>,
    @InjectRepository(CertificacionParticipante)
    private readonly certificacionParticipanteRepository: Repository<CertificacionParticipante>,
    @InjectRepository(PagoCertificacion)
    private readonly PagoCertificacionRepository: Repository<PagoCertificacion>,
    @InjectRepository(Curso)
    private readonly cursoRepository: Repository<Curso>,
    @InjectRepository(Examenes)
    private readonly examenesRepository: Repository<Examenes>,
    @InjectRepository(Certificaciones)
    private readonly certificacionesRepository: Repository<Certificaciones>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createParticipanteDto: CreateParticipanteDto) {
    try {
      const { curso, montoCurso, monto, concepto, fecha, ...participanteData } =
        createParticipanteDto;
      let participanteSaved: Participante;

      const cursoFind = await this.cursoRepository.findOneBy({
        id: +createParticipanteDto.curso,
      });

      if (!cursoFind) {
        throw new BadRequestException('Curso no encontrado');
      }

      let montoFinal;

      const matricula = this.generarMatricula(createParticipanteDto.nombre);
      participanteData.matricula = matricula;
      const participante = this.participanteRepository.create(participanteData);
      participanteSaved = await this.participanteRepository.save(participante);

      const validarParticipante =
        await this.cursoParticipanteRepository.findOne({
          where: { participante: participanteSaved, curso: cursoFind },
        });

      if (validarParticipante) {
        throw new BadRequestException('El participante ya está registrado');
      }

      if (montoCurso !== 0) {
        montoFinal = montoCurso;
      } else {
        montoFinal = cursoFind.precio;
      }

      const cursoParticipante = this.cursoParticipanteRepository.create({
        participante: participanteSaved,
        curso: cursoFind,
        precio: montoFinal,
      });

      const cursoGuardado = await this.cursoParticipanteRepository.save(
        cursoParticipante,
      );

      const pago = this.pagoCursoRepository.create({
        curso: cursoGuardado,
        monto,
        concepto,
        fecha,
      });

      await this.pagoCursoRepository.save(pago);

      return participanteSaved;
    } catch (error) {
      this.handleException(error);
    }
  }

  async createParticipante(createParticipanteDto: CreateParticipantesDto) {
    try {
      const matricula = this.generarMatricula(createParticipanteDto.nombre);
      createParticipanteDto.matricula = matricula;
      const participante = this.participanteRepository.create(
        createParticipanteDto,
      );
      await this.participanteRepository.save(participante);
      return participante;
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query =
        this.participanteRepository.createQueryBuilder('participante');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`participante.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `participante.${filterDto.field}`;
          const value = filterDto.value;
          const numericValue = Number(value);
          if (isNaN(numericValue)) {
            query.andWhere(`${field} ILIKE :value`, { value: `%${value}%` });
          }
          if (!isNaN(numericValue)) {
            query.where(`CAST(${field} AS TEXT) ILIKE :value`, {
              value: `%${value}%`,
            });
          }
        });
      }

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }

      const [participantes, total] = await query.getManyAndCount();

      return {
        data: participantes,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async findOne(id: number) {
    try {
      const participante = await this.participanteRepository.findOneBy({ id });
      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }
      return participante;
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateParticipanteDto: UpdateParticipanteDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const participante = await this.participanteRepository.preload({
        id,
        ...updateParticipanteDto,
      });
      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(participante);
      await queryRunner.commitTransaction();
      return participante;
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  remove(id: number) {
    try {
      const participante = this.participanteRepository.findOneBy({ id });
      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }
      this.participanteRepository.delete({ id });
      return { message: `Participante #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  deletePago(id: number) {
    try {
      const pago = this.pagoCursoRepository.findOneBy({ id });
      if (!pago) {
        throw new BadRequestException('Pago no encontrado');
      }
      this.pagoCursoRepository.delete({ id });
      return { message: `Pago #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  private generarMatricula(nombre: string): string {
    // Extraer las iniciales del nombre y los apellidos
    const iniciales = nombre
      .split(' ')
      .map((parte) => parte[0])
      .join('');

    // Generar un número aleatorio de 4 dígitos
    const numeroAleatorio = Math.floor(1000 + Math.random() * 9000);

    // Combinar las iniciales y el número aleatorio para formar la matrícula
    return `${iniciales}${numeroAleatorio}`;
  }

  // Inscripciones

  async CreateInscripcion(createInscripcionDto: CreateInscripcionDto) {
    try {
      if (createInscripcionDto.precio == 0) {
        const curso = await this.cursoRepository.findOneBy({
          id: +createInscripcionDto.curso,
        });
        if (!curso) {
          throw new BadRequestException('Curso no encontrado');
        }
        createInscripcionDto.precio = curso.precio;
      }
      const inscripcion =
        this.cursoParticipanteRepository.create(createInscripcionDto);
      await this.cursoParticipanteRepository.save(inscripcion);
      return inscripcion;
    } catch (error) {
      this.handleException(error);
    }
  }

  async allInscripciones(id: number, paginationDto: PaginationDto) {
    try {
      const query =
        this.cursoParticipanteRepository.createQueryBuilder(
          'Cursoparticipante',
        );

      query.where('Cursoparticipante.participante = :id', { id });
      query.leftJoinAndSelect('Cursoparticipante.curso', 'curso');

      const { size, page } = paginationDto;

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }
      const [inscripciones, total] = await query.getManyAndCount();

      const newInscripciones: any = [...inscripciones];

      for (let i = 0; i < newInscripciones.length; i++) {
        const pagos = await this.allPagos(newInscripciones[i].id);
        const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
        newInscripciones[i].total_pagado = total;
      }

      return {
        data: newInscripciones,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async pagosCursos(body: CreatePagoDto) {
    try {
      const pago = this.pagoCursoRepository.create(body);
      await this.pagoCursoRepository.save(pago);
      const pagos = await this.allPagos(+body.curso);
      // contar el total de pagos
      const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
      // si el total de pagos es igual al precio del curso, cambiar el status a pagado
      const inscripcion = await this.cursoParticipanteRepository.findOneBy({
        id: +body.curso,
      });
      if (inscripcion) {
        if (total >= inscripcion.precio) {
          inscripcion.status = 'pagado';
          await this.cursoParticipanteRepository.save(inscripcion);
        }
      }
      return pago;
    } catch (error) {
      this.handleException(error);
    }
  }

  async allPagos(id: number) {
    try {
      const query = this.pagoCursoRepository.createQueryBuilder('PagoCurso');
      query.where('PagoCurso.curso.id = :id', { id });
      const pagos = await query.getMany();
      return pagos;
    } catch (error) {
      this.handleException(error);
    }
  }

  // Exámenes
  async CreateExamen(createExamenDto: CreateExamenDto) {
    try {
      if (createExamenDto.precio == 0) {
        const examen = await this.examenesRepository.findOneBy({
          id: +createExamenDto.examen,
        });
        if (!examen) {
          throw new BadRequestException('Examen no encontrado');
        }
        createExamenDto.precio = examen.precio;
      }
      const examen = this.examenParticipanteRepository.create(createExamenDto);
      await this.examenParticipanteRepository.save(examen);
      return examen;
    } catch (error) {
      this.handleException(error);
    }
  }

  async CreateExamenPanel(createExamenDto: CreateExamenPanelDto) {
    try {
      let status = 'pendiente';
      const examen = await this.examenesRepository.findOneBy({
        id: +createExamenDto.examen,
      });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      if (createExamenDto.precio == 0) {
        createExamenDto.precio = examen.precio;
      }

      if (
        createExamenDto.precio == 0 &&
        createExamenDto.monto >= examen.precio
      ) {
        status = 'pagado';
      } else if (
        createExamenDto.precio !== 0 &&
        createExamenDto.monto >= createExamenDto.precio
      ) {
        status = 'pagado';
      }

      const examenPart = this.examenParticipanteRepository.create({
        participante: createExamenDto.participante,
        examen: createExamenDto.examen,
        precio: createExamenDto.precio,
        status
      });
      const ex = await this.examenParticipanteRepository.save(examenPart);
      const pago = this.pagoExamenRepository.create({
        examen: ex,
        monto: createExamenDto.monto,
        concepto: createExamenDto.concepto,
        fecha: createExamenDto.fecha,
      });
      await this.pagoExamenRepository.save(pago);

      return 'Examen creado con éxito';
    } catch (error) {
      this.handleException(error);
    }
  }

  async updateExamen(id: number, status: any) {
    try {
      const examen = await this.examenParticipanteRepository.findOneBy({ id });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      examen.statusApprove = status.status;
      await this.examenParticipanteRepository.save(examen);
      return examen;
    } catch (error) {
      this.handleException(error);
    }
  }

  async upadateExamenAgenda(id: number, body: any) {
    try {
      const examen = await this.examenParticipanteRepository.findOneBy({ id });
      const { fecha, time } = body;
      const validarHorario = await this.availableHours(fecha);

      if (time === examen.time && fecha === examen.fecha) {
        throw new BadRequestException('No se han realizado cambios');
      }

      if (validarHorario.length > 0 && validarHorario.includes(time)) {
        throw new BadRequestException('Horario no disponible');
      }

      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }

      const updateExamen = await this.examenParticipanteRepository.preload({
        id,
        ...body,
      });

      if (!updateExamen) {
        throw new BadRequestException('Examen no encontrado');
      }
      await this.examenParticipanteRepository.save(updateExamen);
      return updateExamen;
    } catch (error) {
      this.handleException(error);
    }
  }

  async deleteExamen(id: number) {
    try {
      const examen = await this.examenParticipanteRepository.findOneBy({ id });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      await this.examenParticipanteRepository.delete({ id });
      return { message: `Examen #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  async updateGuia(id: number, status: any) {
    try {
      const examen = await this.examenParticipanteRepository.findOneBy({ id });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      examen.guia = status.guia;
      await this.examenParticipanteRepository.save(examen);
      return examen;
    } catch (error) {
      this.handleException(error);
    }
  }

  async allExamenes(id: number, paginationDto: PaginationDto) {
    try {
      const query =
        this.examenParticipanteRepository.createQueryBuilder(
          'ExamenParticipante',
        );
      query.where('ExamenParticipante.participante = :id', { id });
      query.leftJoinAndSelect('ExamenParticipante.examen', 'examen');
      const { size, page } = paginationDto;

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }
      const [examenes, total] = await query.getManyAndCount();

      const newInscripciones: any = [...examenes];

      for (let i = 0; i < newInscripciones.length; i++) {
        const pagos = await this.allPagosExamenes(newInscripciones[i].id);
        const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
        newInscripciones[i].total_pagado = total;
      }

      return {
        data: newInscripciones,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async pagosExamenes(body: CreateExamenPagoDto) {
    try {
      const pago = this.pagoExamenRepository.create(body);
      await this.pagoExamenRepository.save(pago);
      const pagos = await this.allPagosExamenes(+body.examen);
      // contar el total de pagos
      const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
      // si el total de pagos es igual al precio del curso, cambiar el status a pagado
      const examen = await this.examenParticipanteRepository.findOneBy({
        id: +body.examen,
      });
      if (examen) {
        if (total >= examen.precio) {
          examen.status = 'pagado';
          await this.examenParticipanteRepository.save(examen);
        }
      }
      return pago;
    } catch (error) {
      this.handleException(error);
    }
  }

  deleteExamenPago(id: number) {
    try {
      const pago = this.pagoExamenRepository.findOneBy({ id });
      if (!pago) {
        throw new BadRequestException('Pago no encontrado');
      }
      this.pagoExamenRepository.delete({ id });
      return { message: `Pago #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  async allPagosExamenes(id: number) {
    try {
      const query = this.pagoExamenRepository.createQueryBuilder('PagoExamen');
      query.where('PagoExamen.examen = :id', { id });
      const pagos = await query.getMany();
      return pagos;
    } catch (error) {
      this.handleException(error);
    }
  }

  // Certificaciones
  async certificaciones(body: CreateCertificacioneDto) {
    try {
      if (body.precio == 0) {
        const certificacion = await this.certificacionesRepository.findOneBy({
          id: +body.certificacion,
        });
        if (!certificacion) {
          throw new BadRequestException('Certificación no encontrada');
        }
        body.precio = certificacion.precio;
      }
      const certificacion =
        this.certificacionParticipanteRepository.create(body);
      await this.certificacionParticipanteRepository.save(certificacion);
      return certificacion;
    } catch (error) {
      this.handleException(error);
    }
  }

  async updateCertificacion(id: number, body: CreateCertificacioneDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const certificacion =
        await this.certificacionParticipanteRepository.findOneBy({ id });
      if (!certificacion) {
        throw new BadRequestException('Certificación no encontrada');
      }
      const updateCertificacion =
        await this.certificacionParticipanteRepository.preload({
          id,
          ...body,
        });
      if (!updateCertificacion) {
        throw new BadRequestException('Egreso no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(updateCertificacion);
      await queryRunner.commitTransaction();
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  async allCertificaciones(id: number, paginationDto: PaginationDto) {
    try {
      const query = this.certificacionParticipanteRepository.createQueryBuilder(
        'CertificacionParticipante',
      );
      query.where('CertificacionParticipante.participante = :id', { id });
      query.leftJoinAndSelect(
        'CertificacionParticipante.certificacion',
        'certificacion',
      );
      const { size, page } = paginationDto;

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }
      const [certificaciones, total] = await query.getManyAndCount();

      const newInscripciones: any = [...certificaciones];

      for (let i = 0; i < newInscripciones.length; i++) {
        const pagos = await this.allPagosCertificaciones(
          newInscripciones[i].id,
        );
        const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
        newInscripciones[i].total_pagado = total;
      }

      return {
        data: certificaciones,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async pagosCertificaciones(body: CreateCertificadoPagoDto) {
    try {
      const pago = this.PagoCertificacionRepository.create(body);
      await this.PagoCertificacionRepository.save(pago);
      const pagos = await this.allPagosCertificaciones(+body.certificacion);
      // contar el total de pagos
      const total = pagos.reduce((acc, pago) => acc + pago.monto, 0);
      // si el total de pagos es igual al precio del curso, cambiar el status a pagado
      const certificacion =
        await this.certificacionParticipanteRepository.findOneBy({
          certificacion: body.certificacion,
        });
      if (certificacion) {
        if (total >= certificacion.precio) {
          certificacion.status = 'pagado';
          await this.certificacionParticipanteRepository.save(certificacion);
        }
      }
      return pago;
    } catch (error) {
      this.handleException(error);
    }
  }

  deleteCertificacionPago(id: number) {
    try {
      const pago = this.PagoCertificacionRepository.findOneBy({ id });
      if (!pago) {
        throw new BadRequestException('Pago no encontrado');
      }
      this.PagoCertificacionRepository.delete({ id });
      return { message: `Pago #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  async allPagosCertificaciones(id: number) {
    try {
      const query =
        this.PagoCertificacionRepository.createQueryBuilder(
          'PagoCertificacion',
        );
      query.where('PagoCertificacion.certificacion = :id', { id });
      const pagos = await query.getMany();
      return pagos;
    } catch (error) {
      this.handleException(error);
    }
  }

  async availableHours(date: Date) {
    try {
      const query =
        this.examenParticipanteRepository.createQueryBuilder(
          'ExamenParticipante',
        );
      query.where('ExamenParticipante.fecha = :date', { date });
      const examenes = await query.getMany();
      const time = examenes.map((examen) => examen.time);
      return time;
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
