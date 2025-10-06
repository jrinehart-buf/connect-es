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
import { createConnectTransport } from "@connectrpc/connect-web";
import { ElizaService } from "./gen/eliza_pb.js";

// Alternatively, use createGrpcWebTransport here for the gRPC-web
// protocol.
const transport = createConnectTransport({ baseUrl: "/" });

void (async () => {
  const client = createClient(ElizaService, transport);
  let lastPrompt = "What is your name?"

  for (;;) {
    print(lastPrompt);
    const name = await prompt();
    const readback = print(`> ${name}`);

    try {
      for await (const res of client.introduce({ name })) {
        lastPrompt = res.sentence.split("\n").pop() || ""
        print(res.sentence);
      }
      break;
    } catch (error) {
      readback.remove();
      printError(`Failed to introduce: ${error}`);
    }
  }

  for (;;) {
    const sentence = await prompt();
    const readback = print(`> ${sentence}`);
    
    try {
      const res = await client.say({ sentence });
      print(res.sentence);
    } catch (error) {
      readback.remove();
      printError(`Failed to say: ${error}`);
      print(lastPrompt);
    }
  }
})();

function print(text: string): HTMLParagraphElement {
  const p = document.createElement("p");
  p.innerText = text;
  p.scrollIntoView();
  document.querySelector<HTMLElement>("#root")?.append(p);
  return p;
}

function printError(text: string): HTMLParagraphElement {
  const p = print(text)
  p.style.color = "red";
  p.style.fontWeight = "bold";
  return p;
}

function prompt(): Promise<string> {
  const input = document.createElement("input");
  input.value = "";
  document.querySelector<HTMLElement>("#root")?.append(input);
  input.focus();
  return new Promise<string>((resolve) => {
    input.onkeyup = (ev) => {
      if (ev.key == "Enter") {
        input.remove();
        input.onkeyup = null;
        resolve(input.value);
      }
    };
  });
}
