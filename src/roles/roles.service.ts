import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Role } from './entities/role.entity';
import { Model, Types } from 'mongoose';
import { PermissionsService } from 'src/permissions/permissions.service';
import { permission } from 'process';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
    private readonly permissionsService: PermissionsService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    // Verifica si ya existe un rol con el mismo nombre
    const roleExist = await this.roleModel.findOne({
      name: createRoleDto.name,
    });

    // Si el rol ya existe, se lanza un error 409
    if (roleExist) {
      throw new ConflictException('Role already exists');
    }

    // Arreglo para almacenar los IDs de los permisos
    const permissionsRole: Types.ObjectId[] = [];

    // Si el DTO incluye permisos, se validan uno por uno
    if (createRoleDto.permissions && createRoleDto.permissions.length > 0) {
      for (const permissions of createRoleDto.permissions) {
        // Buscar el permiso por nombre
        const permissionFound =
          await this.permissionsService.findPermissionByName(permissions.name);

        // Si el permiso no existe, se lanza error
        if (!permissionFound) {
          throw new ConflictException(
            `Permission ${permissions.name} does not exist`,
          );
        }

        // Se guarda el ObjectId del permiso
        permissionsRole.push(permissionFound._id);
      }
    }

    // Crear el rol con su nombre y permisos asociados
    const role = new this.roleModel({
      name: createRoleDto.name,
      permissions: permissionsRole,
    });

    // Guardar el rol en la base de datos
    return role.save();
  }

  findAll(name: string) {
    const filter = {};

    if (name) {
      filter['name'] = {
        $regex: name.trim(),
        $options: 'i',
      };
    }

    return this.roleModel.find(filter).populate('permissions');
  }

  async findOne(id: string, populatePermissions = false) {
    let query = this.roleModel.findById(id);

    if (populatePermissions) {
      query = query.populate('permissions');
    }

    const role = await query;

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  findRoleByName(name: string) {
    return this.roleModel
      .findOne({
        name,
      })
      .populate('permissions');
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    // Verificar que exista
    const roleExist = await this.findOne(id);

    // Objeto de actualización dinámico
    const updateData: Partial<any> = {};

    // Validar nombre (si viene)
    if (updateRoleDto.name) {
      const newRoleExist = await this.findRoleByName(updateRoleDto.name);

      if (
        newRoleExist &&
        newRoleExist._id.toString() !== roleExist._id.toString()
      ) {
        throw new ConflictException('Role name already exists');
      }

      updateData.name = updateRoleDto.name;
    }

    // Validar permisos (si vienen)
    if (updateRoleDto.permissions && updateRoleDto.permissions.length > 0) {
      const permissionsRole: Types.ObjectId[] = [];

      for (const permissions of updateRoleDto.permissions) {
        const permissionFound =
          await this.permissionsService.findPermissionByName(permissions.name);

        if (!permissionFound) {
          throw new ConflictException(
            `Permission ${permissions.name} does not exist`,
          );
        }

        permissionsRole.push(permissionFound._id);
      }

      updateData.permissions = permissionsRole;
    }

    // Si no viene nada, no actualices
    if (Object.keys(updateData).length === 0) {
      return this.findOne(id, true);
    }

    // Ejecutar update
    await roleExist.updateOne(updateData);

    return this.findOne(id, true);
  }

  async deletedPermissionsOfRole(id: string, updateRoleDto: UpdateRoleDto) {
    // Verificar que exista el rol
    const roleExist = await this.findOne(id);

    // Validar que vengan permisos
    if (!updateRoleDto.permissions || updateRoleDto.permissions.length === 0) {
      throw new BadRequestException('Permissions are required');
    }

    // Convertir nombres a ObjectId
    const permissionsIds: Types.ObjectId[] = [];

    for (const permission of updateRoleDto.permissions) {
      const permissionFound =
        await this.permissionsService.findPermissionByName(permission.name);

      if (!permissionFound) {
        throw new NotFoundException(`Permission ${permission.name} not found`);
      }

      permissionsIds.push(permissionFound._id);
    }

    // Eliminar solo esos permisos
    const updatedRole = await this.roleModel
      .findByIdAndUpdate(
        id,
        {
          $pull: {
            permissions: { $in: permissionsIds },
          },
        },
        { new: true },
      )
      .populate('permissions');

    return updatedRole;
  }

  async remove(name: string) {
    const roleExists = await this.findRoleByName(name);
    if(roleExists){
      const numberUsers = await this.usersService.numberUserWithRole(name);

      if(numberUsers > 0){
        throw new ConflictException(`Exists Users with the rol: ${name}`);
      }

      return roleExists.deleteOne();

    }else{
      throw new NotFoundException(`User with name: ${name} no exist`);
    }
  }
}
