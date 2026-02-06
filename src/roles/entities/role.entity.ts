import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema()
export class Role {

    @Prop({unique: true, required: true, uppercase: true, trim: true})
    name: string;

    @Prop({type: [Types.ObjectId], ref: 'Permission', default: []})
    permissions: any[];

}

export const rolesSchema = SchemaFactory.createForClass(Role);