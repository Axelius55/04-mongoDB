import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('mongo/api')

  app.useGlobalPipes(new ValidationPipe({
    transform: true, //Convierte JSON a instancias reales del DTO
    whitelist: true, //Elimina propiedades que NO estén en el DTO
    forbidNonWhitelisted: true, //Lanza error si llega algo extra
  }))

   const config = new DocumentBuilder()
    .setTitle('Mongo DB')
    .setDescription('MONGO DB EXAMPLE')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
