
import express from 'express';

const app = express();



app.use(express.json());

app.get("/",(req,res)=>{
    res.status(200).json({
    status: 'ok',
    service: 'ECHO API',
    timestamp: new Date().toISOString()
  })
})
export default app;
