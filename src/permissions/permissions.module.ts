import { Module } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { permissionSchema } from './entities/permission.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: 'Permission',
        schema: permissionSchema,
      },
    ]),
  ],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class PermissionsModule {}
