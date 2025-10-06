// Copyright 2021-2025 The Connect Authors
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { createClient } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-node";
import { ElizaService } from "./gen/eliza_pb.js";
import { stdin, stdout, env } from "node:process";
import * as readline from "node:readline/promises";

const rl = readline.createInterface(stdin, stdout);

let rejectUnauthorized = true;
if (env.NODE_EXTRA_CA_CERTS == undefined) {
  rl.write(
    "! Looks like you did not let Node.js know about your certificate authority for \n",
  );
  rl.write(
    "! local development yet. This is fine, we'll ignore TLS errors in this example \n",
  );
  rl.write("! client. \n\n");
  rejectUnauthorized = false;
}

// Alternatively, use createGrpcTransport or createGrpcWebTransport here
// to use one of the other supported protocols.
const transport = createConnectTransport({
  httpVersion: "2",
  baseUrl: "https://localhost:8443",
  nodeOptions: { rejectUnauthorized },
});

void (async () => {
  const client = createClient(ElizaService, transport);

  for (;;) {
      const name = await rl.question("What is your name?\n> ");

      try {
          for await (const res of client.introduce({ name })) {
              rl.write(res.sentence + "\n");
          }
          break;
      } catch (err) {
          rl.write(`failed to introduce: ${err instanceof Error ? err : "unknown" }\n`);
      }
  }

  for (;;) {
      const sentence = await rl.question("> ");
      try {
          const res = await client.say({ sentence });
          rl.write(res.sentence + "\n");
      } catch (err) {
          rl.write(`failed to say: ${err instanceof Error ? err : "unknown" }\n`);
      }
  }
})();
