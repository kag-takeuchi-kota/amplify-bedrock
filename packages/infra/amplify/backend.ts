import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource";
import { addAgentCoreResources } from "./custom/agentcore/resource";

const backend = defineBackend({
	auth,
});

const agentcoreResources = addAgentCoreResources(
	backend.createStack("agentcore"),
	{
		userPool: backend.auth.resources.userPool,
		userPoolClient: backend.auth.resources.userPoolClient,
	},
);

backend.addOutput({
	custom: {
		agentcore: {
			runtimeArn: agentcoreResources.runtime.agentRuntimeArn,
			dockerImageUri: agentcoreResources.asset.imageUri,
			roleArn: agentcoreResources.roleAgentCore.roleArn,
		},
	},
});
