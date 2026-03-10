import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import prisma from '../database/prismaClient';

// Mock de Prisma
vi.mock('../database/prismaClient', () => ({
  default: {
    game: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  },
}));

describe('Game API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /health', () => {
    it('debería retornar 200 y el estado ok', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
    });
  });

  describe('GET /api/games', () => {
    it('debería listar los juegos exitosamente', async () => {
      const mockGames = [
        { id: 1, nombre: 'Catan', tipo: 'Estrategia', disponible: true },
      ];
      (prisma.game.findMany as any).mockResolvedValue(mockGames);
      (prisma.game.count as any).mockResolvedValue(1);

      const response = await request(app).get('/api/games');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockGames);
      expect(response.body.meta.total).toBe(1);
    });
  });

  describe('GET /api/games/:id', () => {
    it('debería retornar un juego por ID', async () => {
      const mockGame = { id: 1, nombre: 'Catan', tipo: 'Estrategia' };
      (prisma.game.findUnique as any).mockResolvedValue(mockGame);

      const response = await request(app).get('/api/games/1');

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(mockGame);
    });

    it('debería retornar 404 si el juego no existe', async () => {
      (prisma.game.findUnique as any).mockResolvedValue(null);

      const response = await request(app).get('/api/games/999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/games', () => {
    it('debería crear un nuevo juego', async () => {
      const newGame = {
        nombre: 'Wingspan',
        tipo: 'Estrategia',
        numeroJugadores: 5,
        edadMinima: 10,
        disponible: true,
        stock: 2,
        tags: ['aves'],
      };

      (prisma.game.findFirst as any).mockResolvedValue(null);
      (prisma.game.create as any).mockResolvedValue({ id: 2, ...newGame });

      const response = await request(app)
        .post('/api/games')
        .send(newGame);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.nombre).toBe('Wingspan');
    });

    it('debería retornar 409 si el nombre ya existe', async () => {
      (prisma.game.findFirst as any).mockResolvedValue({ id: 1, nombre: 'Catan' });

      const response = await request(app)
        .post('/api/games')
        .send({ nombre: 'Catan', tipo: 'Estrategia', numeroJugadores: 4, edadMinima: 10 });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });
  });
});
