import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsEmail, IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";
import { CreateRoleDto } from "src/roles/dto/create-role.dto";

export class CreateUserDto {

    @ApiProperty({
        name: "name",
        type: String,
        description: "The name of the user",
        example: "John Doe",
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({
        name: "email",
        type: String,
        description: "The email of the user",
        example: "john.doe@example.com",
        required: true,
    })
    @IsString()
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({
        name: "birthdate",
        type: String,
        description: "The birthdate of the user",
        example: "1990-01-01",
        required: true,
    })
    @Type(() => Date)
    @IsDate()
    @IsNotEmpty()
    birthdate: Date;

    @ApiProperty({
        name: 'role',
        type: CreateRoleDto,
        description: 'The role assigned to the user',
        required: false,
    })
    @Type(() => CreateRoleDto)
    @IsOptional()
    @IsObject()
    role?: CreateRoleDto;

}
