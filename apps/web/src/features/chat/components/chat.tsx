import { CopilotKit } from "@copilotkit/react-core";
import { CopilotSidebar } from "@copilotkit/react-core/v2";
import { getInvokeAgentURL, type Session } from "@repo/adapter";

export type ChatProps = {
	session: Session;
	token: string;
};

export function Chat({ session, token }: ChatProps) {
	if (!token) {
		return <div>Please log in to access the chat.</div>;
	}

	const header = {
		Authorization: `Bearer ${token}`,
		"X-Amzn-Bedrock-AgentCore-Runtime-Session-Id": session.id,
	};

	const runtimeURL = getInvokeAgentURL();

	return (
		<CopilotKit
			threadId={session.id}
			headers={header}
			agent="rootAgent"
			runtimeUrl={runtimeURL}
		>
			<CopilotSidebar />
		</CopilotKit>
	);
}
