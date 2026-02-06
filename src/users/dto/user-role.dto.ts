import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsNumber, IsPositive, IsString, IsUppercase } from "class-validator"

export class UserRoleDto {

    @ApiProperty({
        name: "userCode",
        type: Number,
        required: true,
        description: "Code identificator",
        example: 1,
    })
    @IsNumber()
    @IsPositive()
    @IsNotEmpty()
    userCode: number;

    @ApiProperty({
        name: "roleName",
        type: String,
        required: true,
        description: "Name of the role",
        example: "INGENIERO",
    })
    @IsString()
    @IsUppercase()
    @IsNotEmpty()
    roleName: string;

}