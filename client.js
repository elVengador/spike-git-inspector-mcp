import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const runUseCase = async () => {
  const client = new Client(
    { name: "git-inspector-client", version: "1.0.0" },
    { capabilities: {} },
  );

  const transport = new StdioClientTransport({
    command: "node",
    args: [path.join(__dirname, "server.js")],
  });
  console.log("client connecting to local server ...");
  await client.connect(transport);
  console.log("client: conecction successful");

  const listResponse = await client.listTools();
  console.log(
    "Tools from server:\n",
    JSON.stringify(listResponse.tools),
    null,
    2,
  );

  console.log(`runing check_git_status to: ${__dirname}`);

  const result = await client.callTool({
    name: "check_git_status",
    arguments: { dirPath: __dirname },
  });
  console.log("result received from server:", result.content[0].text);

  await transport.close();
};

runUseCase().catch(console.error);
