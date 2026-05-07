import { registerCopilotKit } from "@ag-ui/mastra/copilotkit";
import { Mastra } from "@mastra/core/mastra";
import { registerApiRoute } from "@mastra/core/server";
import { rootAgent } from "./agents/root-agent";

export const mastra = new Mastra({
	agents: {
		rootAgent,
	},
	server: {
		port: 8080,
		host: "0.0.0.0",
		apiRoutes: [
			registerCopilotKit({
				path: "/invocations",
				resourceId: "rootAgent",
			}),
			registerApiRoute("/ping", {
				method: "GET",
				handler: (c) => {
					return c.json({
						status: "Healthy",
						time_of_last_update: Math.floor(Date.now() / 1000),
					});
				},
			}),
		],
	},
	bundler: {
		// externals: ["@copilotkit/runtime"],
		externals: true,
	},
});
