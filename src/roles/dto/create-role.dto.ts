import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CreatePermissionDto } from "src/permissions/dto/create-permission.dto";

export class CreateRoleDto {
    @ApiProperty({
        name: 'name',
        type: String,
        required: true,
        description : 'The name of the role',
        example: 'Admin'   
    })
    @IsString()
    @IsNotEmpty()
    name!: string;

    @ApiProperty({
        name: 'permissions',
        type: [CreatePermissionDto],
        description: 'List of permissions associated with the role',
        required: false,
    })
    @IsArray()
    @IsOptional()
    @Type(() => CreatePermissionDto)
    permissions?: CreatePermissionDto[] = [];

}
