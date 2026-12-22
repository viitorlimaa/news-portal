import type { IPodcastsService } from "../contracts/ipodcasts-service.js";
import { resultSchema } from "../infra/result-schema.js";
import Result from "../infra/result.js";
import { PodcastsRepository } from "../repository/podcasts-repository.js";
import { HttpError } from "../shared/controller-error.js";
import type { PodcastsInput } from "../validation/input-schemas.js";
import { podcastsSchema, type Podcasts } from "../validation/podcasts-schema.js";

export class PodcastsService implements IPodcastsService {
  async create(input: PodcastsInput): Promise<Podcasts> {
    return await PodcastsRepository.create(input);
  }

  async delete(id: string): Promise<void> {
    if (!await PodcastsRepository.delete(id)) {
      throw new HttpError(404, `Podcast ${id} não encontrado`);
    }
  }

  async get(_id: string): Promise<Podcasts> {
    const result = await PodcastsRepository.findById(_id);
    if (!result) throw new HttpError(404, `Podcast ${_id} não encontrado`);
    return result;
  }

  async getAll(page: number, qtd: number): Promise<Result<Podcasts>> {
    const result = new Result<Podcasts>();
    result.Page = page;
    result.Qtd = qtd;
    const [total, data] = await Promise.all([
      PodcastsRepository.countAll(),
      PodcastsRepository.findAll(page, qtd),
    ]);
    result.Total = total;
    result.Data = data;
    return resultSchema(podcastsSchema).parse(result);
  }
}
