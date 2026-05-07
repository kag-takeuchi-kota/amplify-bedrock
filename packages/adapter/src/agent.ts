import outputs from "@repo/infra/amplify_outputs.json";

export function getInvokeAgentURL() {
	const part = encodeURIComponent(outputs.custom.agentcore.runtimeArn);
	return `https://bedrock-agentcore.ap-northeast-1.amazonaws.com/runtimes/${part}/invocations?qualifier=DEFAULT`;
}

export function invokeAgent(payload: unknown, token: string) {
	return fetch(getInvokeAgentURL(), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(payload),
	}).then((response) => {
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		return response.json();
	});
}

export type Session = {
	id: string;
	title: string;
	createdAt: number;
	updatedAt: number;
};

export function createSession(): Session {
	return {
		id: crypto.randomUUID(),
		title: "New Session",
		createdAt: Date.now(),
		updatedAt: Date.now(),
	};
}
