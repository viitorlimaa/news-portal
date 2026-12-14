import "reflect-metadata";
import "../shared/container.js";
import { env } from "../shared/env.js";
import startup from "./startup.js";

startup.app.listen(env.PORT, () => {
  console.log(`Servidor rodando na porta: ${env.PORT}`);
});
