import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.config';
import { WORD_PROVIDER } from '../../src/application/word-provider';
import { Word } from '../../src/domain/word';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(WORD_PROVIDER)
    .useValue({ provideWord: () => Word.from('KISSA') })
    .compile();

  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();

  return app;
}
