import { DataSource, Repository } from 'typeorm';
import { ModulePermission } from './entities/module.entity';

const moduleData = [
  { name: 'Dashboard' },
  { name: 'Participants' },
  { name: 'Cursos' },
  { name: 'Examenes' },
  { name: 'Certificaciones' },
  { name: 'Sedes' },
  { name: 'Permisos' },
  { name: 'Auth' },
  { name: 'Administracion' },
];

export async function seedModules(dataSource: DataSource): Promise<void> {
  const repo: Repository<ModulePermission> =
    dataSource.getRepository(ModulePermission);

  for (const mod of moduleData) {
    let module = await repo.findOneBy({ name: mod.name });
    if (!module) {
      module = repo.create(mod);
      await repo.save(module);
    }
  }
}
