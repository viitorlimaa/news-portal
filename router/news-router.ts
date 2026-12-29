import type { Request, Response } from "express";
import express from "express";
import { container } from "tsyringe";
import NewsController from "../controllers/news-controller.js";
import { requireAdmin } from "../shared/require-admin.js";

const newsRouter = express.Router();

newsRouter
  .route("/api/v1/news/:page/:qtd")
  .get((req: Request, res: Response) => {
    const news = container.resolve(NewsController);
    return news.get(req, res);
  });

newsRouter.post("/api/v1/news", requireAdmin, (req: Request, res: Response) => {
  const news = container.resolve(NewsController);
  return news.create(req, res);
});

newsRouter.route("/api/v1/news/:id").get((req: Request, res: Response) => {
  const news = container.resolve(NewsController);
  return news.getById(req, res);
});

newsRouter.delete("/api/v1/news/:id", requireAdmin, (req: Request, res: Response) => {
  const news = container.resolve(NewsController);
  return news.delete(req, res);
});

export default newsRouter;
