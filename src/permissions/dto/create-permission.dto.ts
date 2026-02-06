import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreatePermissionDto {
    @ApiProperty({
        name: 'name',
        type: String,
        description: 'The name of the permission',
        example: 'READ',
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    name!: string;

}
