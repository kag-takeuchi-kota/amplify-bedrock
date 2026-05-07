import path from "node:path";
import * as agentcore from "@aws-cdk/aws-bedrock-agentcore-alpha";
import cdk from "aws-cdk-lib";
// import agentcore from "aws-cdk-lib/aws-bedrockagentcore";
import ecrAssets from "aws-cdk-lib/aws-ecr-assets";
import iam from "aws-cdk-lib/aws-iam";

const __filename = new URL(import.meta.url).pathname;
const __dirname = path.dirname(__filename);

function getProjectRoot(): string {
	return path.resolve(__dirname, ...Array(5).fill(".."));
}

type AgentCoreProps = {
	userPool: cdk.aws_cognito.IUserPool;
	userPoolClient: cdk.aws_cognito.IUserPoolClient;
};

export function addAgentCoreResources(stack: cdk.Stack, props: AgentCoreProps) {
	// Define your AWS resources here using CDK constructs
	const asset = new ecrAssets.DockerImageAsset(stack, "AgentCoreDockerImage", {
		directory: getProjectRoot(),
		platform: ecrAssets.Platform.LINUX_ARM64,
		file: path.join("apps", "agent", "Dockerfile"),
		target: "agent",
	});

	const roleAgentCore = createAgentCoreRole(stack, asset);

	const loggroup = new cdk.aws_logs.LogGroup(stack, "AgentCoreLogGroup", {
		logGroupName: `/aws/bedrockagentcore/runtimes/${cdk.Aws.STACK_NAME}-AgentRuntime`,
		retention: cdk.aws_logs.RetentionDays.ONE_WEEK,
		removalPolicy: cdk.RemovalPolicy.DESTROY,
	});

	const runtime = new agentcore.Runtime(stack, "AgentCoreRuntime", {
		runtimeName: "AgentRuntime",
		description: "Runtime for Bedrock AgentCore",
		executionRole: roleAgentCore,
		agentRuntimeArtifact: agentcore.AgentRuntimeArtifact.fromEcrRepository(
			asset.repository,
			asset.imageTag,
		),
		protocolConfiguration: "AGUI" as agentcore.ProtocolType,
		networkConfiguration:
			agentcore.RuntimeNetworkConfiguration.usingPublicNetwork(),
		authorizerConfiguration:
			agentcore.RuntimeAuthorizerConfiguration.usingCognito(props.userPool, [
				props.userPoolClient,
			]),
		loggingConfigs: [
			{
				logType: agentcore.LogType.APPLICATION_LOGS,
				destination: agentcore.LoggingDestination.cloudWatchLogs(loggroup),
			},
			{
				logType: agentcore.LogType.USAGE_LOGS,
				destination: agentcore.LoggingDestination.cloudWatchLogs(loggroup),
			},
		],
	});

	runtime.node.addDependency(roleAgentCore);

	return {
		roleAgentCore,
		runtime,
		asset,
	};
}

function createAgentCoreRole(
	stack: cdk.Stack,
	asset: ecrAssets.DockerImageAsset,
): iam.Role {
	const role = new iam.Role(stack, "AgentCoreRole", {
		assumedBy: new iam.CompositePrincipal(
			new iam.ServicePrincipal("bedrock-agentcore.amazonaws.com", {
				conditions: {
					StringEquals: {
						"aws:SourceAccount": stack.account,
					},
					ArnLike: {
						"aws:SourceArn": `arn:aws:bedrock-agentcore:${stack.region}:${stack.account}:*`,
					},
				},
			}),
		),
		description: "IAM role for AgentCore to access necessary AWS resources",
	});

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: ["logs:CreateLogGroup", "logs:DescribeLogStreams"],
			resources: [
				`arn:aws:logs:${stack.region}:${stack.account}:log-group:/aws/bedrockagentcore/runtimes/*`,
			],
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: ["logs:DescribeLogGroups"],
			resources: [`arn:aws:logs:${stack.region}:${stack.account}:log-group:*`],
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: ["logs:CreateLogStream", "logs:PutLogEvents"],
			resources: [
				`arn:aws:logs:${stack.region}:${stack.account}:log-group:/aws/bedrockagentcore/runtimes/*:log-stream:*`,
			],
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: [
				"xray:PutTraceSegments",
				"xray:PutTelemetryRecords",
				"xray:GetSamplingRules",
				"xray:GetSamplingTargets",
			],
			resources: [`*`],
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: ["cloudwatch:PutMetricData"],
			resources: [`*`],
			conditions: {
				StringEquals: {
					"cloudwatch:namespace": "bedrock-agentcore",
				},
			},
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: [
				"bedrock-agentcore:GetWorkloadAccessToken",
				"bedrock-agentcore:GetWorkloadAccessTokenForJWT",
				"bedrock-agentcore:GetWorkloadAccessTokenForUserId",
			],
			resources: [
				`arn:aws:bedrock-agentcore:${stack.region}:${stack.account}:workload-identity-directory/default`,
				`arn:aws:bedrock-agentcore:${stack.region}:${stack.account}:workload-identity-directory/default/workload-identity/agentName-*`,
			],
		}),
	);

	role.addToPolicy(
		new iam.PolicyStatement({
			effect: iam.Effect.ALLOW,
			actions: ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
			resources: [
				`arn:aws:bedrock:*::foundation-model/*`,
				`arn:aws:bedrock:${stack.region}:${stack.account}:*`,
			],
		}),
	);

	asset.repository.grantPull(role);

	return role;
}
