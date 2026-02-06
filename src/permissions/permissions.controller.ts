import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';

@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @ApiOperation({
    description: "Create a new permission",
  })
  @ApiBody({
    description: "Permission creation payload",
    type: CreatePermissionDto,
    examples: {
      example1: {
        value: {
          name: 'READ'
        }
      }
    }
  })
  @ApiResponse({
    status: 201,
    description: 'The permission has been successfully created.',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict. Permission already exists.',
  })
  @Post()
  create(@Body() createPermissionDto: CreatePermissionDto) {
    return this.permissionsService.create(createPermissionDto);
  }


  @ApiOperation({
    description: "Retrieve all permissions, optionally filtered by name",
  })
  @ApiResponse({
    status: 200,
    description: 'List of permissions retrieved successfully.',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
    description: 'Filter permissions by name (case-insensitive, partial match)',
  })
  @Get()
  findAll(@Query('name') name: string) {
    return this.permissionsService.findAll(name);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
  
    return this.permissionsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePermissionDto: UpdatePermissionDto) {
    return this.permissionsService.update(id, updatePermissionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.permissionsService.remove(id);
  }
}
