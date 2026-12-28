
import express from 'express';
import { errorHandler } from './common/middlewares/error-handler.middleware';
import { NotFoundError } from './common/errors/not-found.error';


const app = express();

app.use(express.json());


app.get("/",(_req,res)=>{
    res.status(200).json({
        status: 'ok',
        service: 'ECHO API',
        timestamp: new Date().toISOString()
    })
})

app.get('/test-error', (_req, _res, next) => {
  next(new NotFoundError('Test resource not found'));
});

app.use(errorHandler)
export default app;
