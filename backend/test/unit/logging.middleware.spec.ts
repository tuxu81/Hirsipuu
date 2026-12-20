import { EventEmitter } from 'events';
import type { NextFunction, Request, Response } from 'express';
import { LoggingMiddleware } from '../../src/infrastructure/logging.middleware';

describe('LoggingMiddleware', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs a structured request event without bodies or headers', () => {
    const middleware = new LoggingMiddleware();
    const req = {
      method: 'POST',
      body: { letter: 'K' },
      headers: { authorization: 'secret' },
    } as unknown as Request;
    const res = new EventEmitter() as unknown as Response;
    res.statusCode = 200;
    const next = jest.fn() as NextFunction;
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    middleware.use(req, res, next);
    res.emit('finish');

    expect(next).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledTimes(1);
    const logged = JSON.parse(logSpy.mock.calls[0][0]);
    expect(logged).toMatchObject({
      event: 'http_request',
      method: 'POST',
      statusCode: 200,
      level: 'info',
    });
    expect(logged).not.toHaveProperty('body');
    expect(logged).not.toHaveProperty('headers');
    expect(logged).not.toHaveProperty('word');
  });

  it('marks throttled responses as warnings', () => {
    const middleware = new LoggingMiddleware();
    const req = { method: 'POST' } as Request;
    const res = new EventEmitter() as unknown as Response;
    res.statusCode = 429;
    const next = jest.fn() as NextFunction;
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    middleware.use(req, res, next);
    res.emit('finish');

    const logged = JSON.parse(logSpy.mock.calls[0][0]);
    expect(logged.level).toBe('warn');
    expect(logged.statusCode).toBe(429);
  });
});
