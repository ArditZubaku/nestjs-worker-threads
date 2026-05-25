import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AppService } from '../app.service';
import { parentPort, workerData } from 'node:worker_threads';

/**
 * @typedef {{ cpuTimeMs: number }} WorkerInput
 */

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });
  const appService = app.get(AppService);

  /** @type {unknown} */
  const raw = workerData;

  /** @type {WorkerInput} */
  const data = raw;

  parentPort.postMessage({
    type: 'log',
    message: 'Worker thread got data',
    data,
  });

  appService.blocking(data.cpuTimeMs);

  parentPort.postMessage({ type: 'result', workerData: data });
}

run()
  .then(() =>
    parentPort.postMessage({
      type: 'log',
      message: 'Finished',
    }),
  )
  .catch((err) => console.error(err));
