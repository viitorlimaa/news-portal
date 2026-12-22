import type { IGalleriesService } from "../contracts/igalleries-services.js";
import { resultSchema } from "../infra/result-schema.js";
import Result from "../infra/result.js";
import { galleriesRepository } from "../repository/galleries-repository.js";
import { HttpError } from "../shared/controller-error.js";
import type { Galleries } from "../validation/galleries-schema.js";
import { galleriesSchema } from "../validation/galleries-schema.js";
import type { GalleriesInput } from "../validation/input-schemas.js";

export class GalleriesService implements IGalleriesService {
  async create(input: GalleriesInput): Promise<Galleries> {
    return await galleriesRepository.create(input);
  }

  async delete(id: string): Promise<void> {
    if (!await galleriesRepository.delete(id)) {
      throw new HttpError(404, `Galeria ${id} não encontrada`);
    }
  }

  async get(_id: string): Promise<Galleries> {
    const result = await galleriesRepository.findById(_id);
    if (!result) throw new HttpError(404, `Galeria ${_id} não encontrada`);
    return result;
  }
  async getAll(page: number, qtd: number): Promise<Result<Galleries>> {
    const result = new Result<Galleries>();
    result.Page = page;
    result.Qtd = qtd;
    const [total, data] = await Promise.all([
      galleriesRepository.countAll(),
      galleriesRepository.findAll(page, qtd),
    ]);
    result.Total = total;
    result.Data = data;
    return resultSchema(galleriesSchema).parse(result);
  }
}
