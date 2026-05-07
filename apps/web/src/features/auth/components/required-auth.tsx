import type { User } from "@repo/adapter";
import React from "react";
import { auth } from "../client";

type RequiredAuthProps = {
	children: React.ReactNode;
	onUnauthorized?: () => void;
	onAuthorized?: (user: User) => void;
	fallback?: React.ReactNode;
};

export function RequiredAuth({
	children,
	onUnauthorized,
	onAuthorized,
	fallback = null,
}: RequiredAuthProps) {
	const [loading, setLoading] = React.useState(true);

	React.useEffect(() => {
		setLoading(true);
		(async () => {
			const user = await auth.getUser();
			if (user) {
				onAuthorized?.(user);
			} else {
				onUnauthorized?.();
			}
			setLoading(false);
		})();
	}, [onUnauthorized, onAuthorized]);

	if (loading) {
		return <>{fallback}</>;
	}

	return <>{children}</>;
}
