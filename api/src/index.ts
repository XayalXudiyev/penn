import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

console.log("Starting server...");
const pool = new Pool({ connectionString: process.env.DATABASE_URL as string });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const app = express();
const port = process.env.PORT;

app.use(helmet());
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

const swaggerServerUrl =
  process.env.API_PUBLIC_URL || "";

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Penn API',
      version: '1.0.0',
      description: 'API Documentation for Penn API',
    },
    servers: [
      {
        url: swaggerServerUrl,
      },
    ],
  },
  apis: ['./src/index.ts'],
};

const swaggerSpec = swaggerJsDoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Retrieve a list of users
 *     description: Retrieve a list of users from the database.
 *     responses:
 *       200:
 *         description: A list of users.
 *       500:
 *         description: Internal server error.
 */
// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/users/seed:
 *   post:
 *     summary: Create a test user
 *     description: Creates a randomly generated test user.
 *     responses:
 *       200:
 *         description: The created user.
 *       500:
 *         description: Failed to create seed user.
 */
// Create a test user (for convenience)
app.post('/api/users/seed', async (req, res) => {
  try {
    const user = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        password: 'password123', // In a real app, hash this!
      },
    });
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create seed user' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
