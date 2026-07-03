import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS so the React frontend can communicate with the backend
  app.enableCors({
    origin: '*', // For development purposes. You can lock this down in production.
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3001);
  console.log(`Backend server successfully started on http://localhost:3001`);
}
bootstrap();
