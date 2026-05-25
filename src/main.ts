import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  if (process.versions?.bun) {
    console.log('Running on Bun');
  } else if (process.versions?.node) {
    console.log('Running on Node.js');
  }
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
