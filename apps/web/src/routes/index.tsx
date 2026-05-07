import { createFileRoute } from "@tanstack/react-router";
import React from "react";
import { auth } from "@/features/auth/client";
import { RequiredAuth } from "@/features/auth/components";
import { Chat } from "@/features/chat/components";
import { useSession } from "@/features/chat/hooks/use-session";

export const Route = createFileRoute("/")({
	component: () => (
		<RequiredAuth>
			<Page />
		</RequiredAuth>
	),
});

function Page() {
	const { session } = useSession();
	const [token, setToken] = React.useState<string>("");
	const [isPending, startTransition] = React.useTransition();

	React.useEffect(() => {
		startTransition(async () => {
			const token = await auth.getToken();
			if (!token) {
				console.warn("No token found for authenticated user");
				return;
			}
			setToken(token);
		});
	}, [session]);

	return (
		<div>
			<h1>Hello, World!</h1>
			{isPending ? (
				<div>Loading...</div>
			) : (
				<Chat session={session} token={token} />
			)}
		</div>
	);
}
