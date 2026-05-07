import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { Agent } from "@mastra/core/agent";

const bedrock = createAmazonBedrock({
	region: "ap-northeast-1",
	credentialProvider: fromNodeProviderChain(),
});

export const rootAgent = new Agent({
	id: "rootAgent",
	name: "Root Agent",
	instructions: `You are a helpful assistant that can answer questions about the weather.`,
	model: bedrock("global.anthropic.claude-sonnet-4-6"),
});
