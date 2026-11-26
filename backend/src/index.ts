import { app } from './app';
import { config } from './config';

app.listen(config.port, (error) => {
  // e.g. the port is already used by another program
  if (error) {
    console.error(`Could not start the API on port ${config.port}: ${error.message}`);
    process.exit(1);
  }

  console.log(`API is running on http://localhost:${config.port}`);
});
