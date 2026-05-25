import { Injectable } from '@nestjs/common';
import { Worker } from 'node:worker_threads';
import { WORKER_THREAD_FILE_PATH } from './worker/config';

type WorkerMessage =
  | { type: 'log'; message: string; data?: unknown }
  | { type: 'result'; workerData: unknown };

@Injectable()
export class AppService {
  blocking(cpuTimeMs: number) {
    const startTime = Date.now();

    while (Date.now() - startTime < cpuTimeMs) {
      continue;
    }
  }

  async worker(cpuTimeMs: number) {
    return new Promise((res, rej) => {
      const worker = new Worker(WORKER_THREAD_FILE_PATH, {
        workerData: {
          cpuTimeMs,
        },
      });

      worker.on('message', (message: WorkerMessage) => {
        if (message.type === 'log') {
          console.log(message.message, message.data ?? '');
          return;
        }

        console.log('Main thread got message: ', { message });
        res(message.workerData);
      });

      worker.on('error', (err) => {
        console.error('Worker threw an error: ', err);
        rej(err as Error);
      });

      worker.on('messageerror', (err) => {
        console.error('Worker message error: ', { err });
        rej(err);
      });

      worker.on('exit', (code) => {
        console.log('Worker exited with code: ', code);
      });
    });
  }
}
