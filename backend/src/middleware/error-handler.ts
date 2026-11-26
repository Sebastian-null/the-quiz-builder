import { ErrorRequestHandler, RequestHandler } from 'express';

// Any URL that no route matched
export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

// Express calls this when something throws inside a route
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Body was not valid JSON, e.g. {"title": }
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Invalid JSON in request body' });
    return;
  }

  // Body is bigger than the limit set in express.json()
  if (err.type === 'entity.too.large') {
    res.status(413).json({ message: 'Request body is too large' });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
};
