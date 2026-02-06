import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission } from './entities/permission.entity';

@Injectable()
export class PermissionsService {

  constructor(
    @InjectModel('Permission') private readonly permissionModel: Model<Permission>
  ){}

  async create(createPermissionDto: CreatePermissionDto) {
    const createPermission = await this.permissionModel.findOne({
      name: createPermissionDto.name
    });

    if(createPermission){
      throw new ConflictException('Permission already exists');
    }

    const p = new this.permissionModel(createPermissionDto);
    return p.save()
  }

  findAll(name: string) {
    const filter = {};
    if(name){
      filter['name'] = {
        $regex: name.trim(),// Busca documentos donde name CONTENGA este texto”
        $options: 'i',      // case-insensitive
      };
    }
    return this.permissionModel.find(filter);
  }

  async findOne(id: string) {
    const permission = await this.permissionModel.findById(id);

    if(!permission){
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: string, updatePermissionDto: UpdatePermissionDto) { // Devuélveme el documento DESPUÉS de actualizarlo new:true
    const newPermission = await this.permissionModel.findByIdAndUpdate(id, updatePermissionDto, { new: true });
    if(!newPermission){
      throw new NotFoundException('Permission not found');
    }
    return newPermission;
  }

  async remove(id: string) {
    const permissionExist = await this.permissionModel.findById(id);
    if(!permissionExist){
      throw new NotFoundException('Permission not found');
    }
    return this.permissionModel.findByIdAndDelete(id);
  }

  findPermissionByName(name: string){
    return this.permissionModel.findOne({name});
  }

}
