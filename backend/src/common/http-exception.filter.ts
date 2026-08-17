import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Http');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();
    const req = ctx.getRequest();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = exception instanceof HttpException ? exception.getResponse() : null;

    let message = 'Something went wrong on our side. Please try again.';
    let errors: Record<string, string> | undefined;

    if (typeof payload === 'string') message = payload;
    else if (payload && typeof payload === 'object') {
      const p = payload as any;
      message = Array.isArray(p.message) ? p.message[0] : p.message || message;
      errors = p.errors;
    }

    if (status >= 500) this.logger.error(`${req.method} ${req.url}`, (exception as any)?.stack);

    res.status(status).json({ statusCode: status, message, ...(errors ? { errors } : {}), path: req.url });
  }
}
