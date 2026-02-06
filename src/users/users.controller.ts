import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { GreaterZeroPipe } from 'src/pipes/greater-zero.pipe';
import { UserRoleDto } from './dto/user-role.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll(
    @Query('page', GreaterZeroPipe) page: number,
    @Query('size', GreaterZeroPipe) size: number,
    @Query('sortBy') sortBy: string,
    @Query('sort') sort: string,

  ) {
    return this.usersService.findAll(page, size, sortBy, sort);
  }

  @Get('users-deleted')
  getUsersDeleted(
    @Query('page', GreaterZeroPipe) page: number,
    @Query('size', GreaterZeroPipe) size: number,
    @Query('sortBy') sortBy: string,
    @Query('sort') sort: string,

  ) {
    return this.usersService.findAll(page, size, sortBy, sort, true);
  }
  @Get('users-actives')
  getUsersActives(
    @Query('page', GreaterZeroPipe) page: number,
    @Query('size', GreaterZeroPipe) size: number,
    @Query('sortBy') sortBy: string,
    @Query('sort') sort: string,

  ) {
    return this.usersService.findAll(page, size, sortBy, sort, false);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOneById(id);
  }
  
  @Patch('/add-role')
  addRoles(@Body() userRoleDto: UserRoleDto) {
    return this.usersService.addRole(userRoleDto);
  }

  @Patch('/remove-role/:userCode')
  removeRole(@Param('userCode') userCode: number) {
    return this.usersService.removeRole(userCode);
  }

  @Patch('/restore/:userCode')
  restoreUser(@Param('userCode') userCode: number) {
    return this.usersService.restoreUser(userCode);
  }

  @Patch('/:userCode')
  update(@Param('userCode') userCode: number, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(userCode, updateUserDto);
  }


  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
