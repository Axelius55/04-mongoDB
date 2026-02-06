import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { permission } from 'process';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  findAll(@Query('name') name: string) {
    return this.rolesService.findAll(name);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Query('permissions') permission?: string) {
    return this.rolesService.findOne(id, permission === "true");
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.update(id, updateRoleDto);
  }
  @Patch('/remove-permissions/:id')
  deletedPermissionsOfRole(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.deletedPermissionsOfRole(id, updateRoleDto);
  }

  @Delete(':name')
  remove(@Param('name') name: string) {
    return this.rolesService.remove(name);
  }
}
