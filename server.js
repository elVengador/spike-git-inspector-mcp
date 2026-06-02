import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { execSync } from "child_process";
import path from "path";

const server = new Server(
  { name: "git-inspector-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "check_git_status",
        description: "verify if the directory has Git pending changes",
        inputSchema: {
          type: "object",
          properties: {
            dirPath: {
              type: "string",
              description: "absolute path of directory to inspect",
            },
          },
          required: ["dirPath"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "check_git_status") {
    const { dirPath } = request.params.arguments;

    try {
      const output = execSync("git status --porcelain", {
        cwd: path.resolve(dirPath),
        stdio: ["pipe", "pipe", "ignore"],
      }).toString();
      const isClean = output.trim() === "";
      return {
        content: [
          {
            type: "text",
            text: isClean
              ? "✅ repository is clean"
              : `⚠️ pending changes:\n${output}`,
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Fail to verify the repository: ${error.message}. Be sure the path exist and it is a git repository`,
          },
        ],
      };
    }
  }
  throw new Error("tool does not exist");
});

const transport = new StdioServerTransport();
await server.connect(transport);
