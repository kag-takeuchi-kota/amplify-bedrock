import { createSession, type Session } from "@repo/adapter";
import { useAtom } from "jotai/react";
import { atomWithStorage } from "jotai/utils";

const atomSession = atomWithStorage<Session>("session", createSession());

export function useSession() {
	const [session, setSession] = useAtom(atomSession);

	const updateSession = (data: Partial<Session>) => {
		setSession((prev) => ({
			...prev,
			...data,
			updatedAt: Date.now(),
		}));
	};

	return { session, updateSession };
}
