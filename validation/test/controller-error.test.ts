import type { Response } from "express";
import { jest } from "@jest/globals";
import { sendControllerError } from "../../shared/controller-error.js";

describe("erros de controller", () => {
  it.each([
    "news_link_unique_idx",
    "videos_link_unique_idx",
    "podcasts_link_unique_idx",
    "galerias_link_unique_idx",
  ])("retorna 409 para violação do índice %s", (constraint) => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    const error = Object.assign(new Error("duplicate key"), {
      code: "23505",
      constraint,
    });

    sendControllerError(response, error);

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.json).toHaveBeenCalledWith({
      error: "Já existe uma publicação com este link.",
    });
  });
});
