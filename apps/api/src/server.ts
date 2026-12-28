
import 'dotenv/config';

import app from './app';

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log('\n🚀 ECHO API is running!');
  console.log(`🌐 Local: http://localhost:${PORT}`);
});
