import { ConflictException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './entities/user.entity';
import { RolesService } from 'src/roles/roles.service';
import { UserRoleDto } from './dto/user-role.dto';

@Injectable()
export class UsersService {
  constructor(
      @InjectModel('User') 
      private readonly usersModel: Model<User>,
      @Inject(forwardRef(() => RolesService))
      private readonly rolesService: RolesService,
      
    ){}

  async create(createUserDto: CreateUserDto) {
    const userExist = await this.findUserByEmail(createUserDto.email);

    if(userExist){
      throw new ConflictException(`Email ${userExist.email} exist`);
    }

    if(createUserDto.role){
      const roleExist = await this.rolesService.findRoleByName(createUserDto.role.name);
      if(!roleExist){
        throw new ConflictException(`Role ${roleExist} no exist`);
      }else{
        createUserDto.role = roleExist;
      }
    }
    const nUsers = await this.usersModel.countDocuments();

    const u = new this.usersModel({
      userCode: nUsers,
      ...createUserDto,
    });

    return u.save();

  }

  async findAll(page: number, size: number, sortBy: string, sort: string, deleted?: boolean) {

    const skip = (page -1) * size;

    const findOptions = {};
    if(deleted != undefined){
      findOptions['deleted'] = deleted;
    }

    const total = await this.usersModel.countDocuments(findOptions)
    const totalPages = Math.ceil(total / size);

    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1 && page <= totalPages;
    const nextPage = hasNextPage ? page + 1 : null;
    const prevPage = hasPrevPage ? page - 1 : null;

    const sortOptions = {}

    if(sortBy && sort){
      switch(sort.toUpperCase()){
        case "ASC":
          sortOptions[sortBy] = 1;
          break;
        case "DESC":
          sortOptions[sortBy] = -1;
          break;
      }
    }else if(sortBy){
      sortOptions[sortBy] = 1;
    }

    const users: User[] = await this.usersModel
    .find(findOptions)
    .sort(sortOptions)
    .skip(skip)
    .limit(size)
    .populate({
      path: 'role',
      populate: {
        path: 'permissions',
        model: 'Permission'
      }
    });

    return {
      content: users,
      page,
      size,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextPage,
      prevPage
    }

  }

  // async getUsersDeleted(page: number, size: number, sortBy: string, sort: string) {

  //   const skip = (page -1) * size;

  //   const total = await this.usersModel.countDocuments({
  //     deleted: true,
  //   })
  //   const totalPages = Math.ceil(total / size);

  //   const hasNextPage = page < totalPages;
  //   const hasPrevPage = page > 1 && page <= totalPages;
  //   const nextPage = hasNextPage ? page + 1 : null;
  //   const prevPage = hasPrevPage ? page - 1 : null;

  //   const sortOptions = {}

  //   if(sortBy && sort){
  //     switch(sort.toUpperCase()){
  //       case "ASC":
  //         sortOptions[sortBy] = 1;
  //         break;
  //       case "DESC":
  //         sortOptions[sortBy] = -1;
  //         break;
  //     }
  //   }else if(sortBy){
  //     sortOptions[sortBy] = 1;
  //   }

  //   const users: User[] = await this.usersModel
  //   .find({deleted: true})
  //   .sort(sortOptions)
  //   .skip(skip)
  //   .limit(size)
  //   .populate({
  //     path: 'role',
  //     populate: {
  //       path: 'permissions',
  //       model: 'Permission'
  //     }
  //   });

  //   return {
  //     content: users,
  //     page,
  //     size,
  //     total,
  //     totalPages,
  //     hasNextPage,
  //     hasPrevPage,
  //     nextPage,
  //     prevPage
  //   }

  // }

  // async getUsersActives(page: number, size: number, sortBy: string, sort: string) {

  //   const skip = (page -1) * size;

  //   const total = await this.usersModel.countDocuments({
  //     deleted: false,
  //   })
  //   const totalPages = Math.ceil(total / size);

  //   const hasNextPage = page < totalPages;
  //   const hasPrevPage = page > 1 && page <= totalPages;
  //   const nextPage = hasNextPage ? page + 1 : null;
  //   const prevPage = hasPrevPage ? page - 1 : null;

  //   const sortOptions = {}

  //   if(sortBy && sort){
  //     switch(sort.toUpperCase()){
  //       case "ASC":
  //         sortOptions[sortBy] = 1;
  //         break;
  //       case "DESC":
  //         sortOptions[sortBy] = -1;
  //         break;
  //     }
  //   }else if(sortBy){
  //     sortOptions[sortBy] = 1;
  //   }

  //   const users: User[] = await this.usersModel
  //   .find({deleted: false})
  //   .sort(sortOptions)
  //   .skip(skip)
  //   .limit(size)
  //   .populate({
  //     path: 'role',
  //     populate: {
  //       path: 'permissions',
  //       model: 'Permission'
  //     }
  //   });

  //   return {
  //     content: users,
  //     page,
  //     size,
  //     total,
  //     totalPages,
  //     hasNextPage,
  //     hasPrevPage,
  //     nextPage,
  //     prevPage
  //   }

  // }

  async findUserByEmail(email?: string){
    return await this.usersModel.findOne({
      email: email,
    }).populate('role');
  }

  async findUserByUserCode(userCode: number){
    return await this.usersModel.findOne({
      userCode,
    }).populate({
      path: 'role',
      populate: {
        path: "permissions",
        model: "Permission"
      }
    });
  }


  findOneById(id: string) {
    return this.usersModel.findById(id);
  }

  async update(userCode: number, updateUserDto: UpdateUserDto) {
    const userExists = await this.findUserByUserCode(userCode)
    if(!userExists){
      throw new NotFoundException(`User with code: ${userCode} no exists`);
    }

    if(userExists.email != updateUserDto.email){
      const emailExists = await this.findUserByEmail(updateUserDto.email);
      if(emailExists){
        throw new ConflictException(`Email ${userExists.email} exist`);
      }
    }

    if(updateUserDto.role){
      const roleExist = await this.rolesService.findRoleByName(updateUserDto.role.name);
      if(!roleExist){
        throw new ConflictException(`Role ${roleExist} no exist`);
      }else{
        updateUserDto.role = roleExist;
      }

      await userExists.updateOne({
        ...updateUserDto,
        role: updateUserDto.role,
      });

      return this.findUserByUserCode(userCode);
    }
  }

  async addRole(userRoleDto: UserRoleDto){
    const userExists = await this.findUserByUserCode(userRoleDto.userCode)
    if(userExists){

      if(userExists.role){
        throw new NotFoundException(`User with code: ${userRoleDto.userCode} already has a role`);
      }else {
        const roleExist = await this.rolesService.findRoleByName(userRoleDto.roleName);

        if(roleExist){
          await userExists.updateOne({
            role: roleExist._id
          })

          return this.findUserByUserCode(userRoleDto.userCode)

        }else{
          throw new NotFoundException(`The rol: ${userRoleDto.roleName} no exists`);
        }

      }


    }else{
      throw new NotFoundException(`User with code: ${userRoleDto.userCode} no exists`);
    }


  }

  async removeRole(userCode: number){
    const userExists = await this.findUserByUserCode(userCode)
    if(userExists){

      if(userExists.role){

        await userExists.updateOne({
          role: null
        })

        return this.findUserByUserCode(userCode);

      }else {
       
        throw new ConflictException(`The user with code: ${userCode} haven't rol`)
      }


    }else{
      throw new NotFoundException(`User with code: ${userCode} no exists`);
    }


  }

  async remove(id: string) {
    const userExist = await this.usersModel.findById(id);

    if(!userExist){
      throw new NotFoundException(`User with ID: ${id} no exists`);
    }

    if(userExist.deleted){
      throw new ConflictException(`User with ID: ${id} already deleted`);
    }else{
      await userExist.updateOne({
        deleted: true,
      });

      return this.findUserByUserCode(userExist.userCode)


    }

  }


  async restoreUser(userCode: number) {
    const userExist = await this.findUserByUserCode(userCode);

    if(!userExist){
      throw new NotFoundException(`User with ID: ${userCode} no exists`);
    }

    if(!userExist.deleted){
      throw new ConflictException(`User with ID: ${userCode} not deleted`);
    }else{
      await userExist.updateOne({
        deleted: false,
      });

      return this.findUserByUserCode(userExist.userCode)


    }

  }

  async numberUserWithRole(roleName: string){
    const userWithRole = await this.usersModel.aggregate([
      {
        $lookup: {
          from: "roles",
          localField: "role",
          foreignField: '_id',
          as: 'roles'
        }
      },
      {
        $match: {
          "roles.name": roleName.trim().toUpperCase()
        }
      },
      {
        $count: "count"
      }
    ]);

    if(userWithRole.length > 0){
      return userWithRole[0].count;
    }else{
      return 0;
    }

  }

}
