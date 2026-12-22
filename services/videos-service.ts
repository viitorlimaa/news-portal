import type { IVideosService } from "../contracts/ivideos-service.js";
import { resultSchema } from "../infra/result-schema.js";
import Result from "../infra/result.js";
import { videosRepository } from "../repository/videos-repository.js";
import { HttpError } from "../shared/controller-error.js";
import type { VideosInput } from "../validation/input-schemas.js";
import { videosSchema, type Videos } from "../validation/videos-schema.js";

export class VideosService implements IVideosService {
  async create(input: VideosInput): Promise<Videos> {
    return await videosRepository.create(input);
  }

  async delete(id: string): Promise<void> {
    if (!await videosRepository.delete(id)) {
      throw new HttpError(404, `Vídeo ${id} não encontrado`);
    }
  }

  async get(_id: string): Promise<Videos> {
    const result = await videosRepository.findById(_id);
    if (!result) throw new HttpError(404, `Vídeo ${_id} não encontrado`);
    return result;
  }
  async getAll(page: number, qtd: number): Promise<Result<Videos>> {
    const result = new Result<Videos>();
    result.Page = page;
    result.Qtd = qtd;
    const [total, data] = await Promise.all([
      videosRepository.countAll(),
      videosRepository.findAll(page, qtd),
    ]);
    result.Total = total;
    result.Data = data;
    return resultSchema(videosSchema).parse(result);
  }
}
