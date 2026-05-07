import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import type { User } from "@repo/adapter";
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	Label,
} from "@repo/ui";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { auth } from "../client";

const loginSchema = z.object({
	email: z.email("有効なメールアドレスを入力してください"),
	password: z.string().min(8, "パスワードは8文字以上である必要があります"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type LoginFormProps = {
	onSuccess?: (user: User) => void;
};

export function LoginForm({ onSuccess }: LoginFormProps) {
	const [serverError, setServerError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>({
		resolver: standardSchemaResolver(loginSchema),
	});

	const onSubmit = async ({ email, password }: LoginFormValues) => {
		setServerError(null);
		try {
			const user = await auth.login(email, password);
			onSuccess?.(user);
		} catch (err) {
			setServerError(
				err instanceof Error ? err.message : "ログインに失敗しました",
			);
		}
	};

	return (
		<Card className="w-full max-w-sm">
			<CardHeader>
				<CardTitle>ログイン</CardTitle>
				<CardDescription>
					メールアドレスとパスワードを入力してください
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="email">メールアドレス</Label>
						<Input
							id="email"
							type="email"
							placeholder="example@example.com"
							autoComplete="email"
							aria-invalid={!!errors.email}
							{...register("email")}
						/>
						{errors.email && (
							<p className="text-sm text-destructive">{errors.email.message}</p>
						)}
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="password">パスワード</Label>
						<Input
							id="password"
							type="password"
							placeholder="パスワード"
							autoComplete="current-password"
							aria-invalid={!!errors.password}
							{...register("password")}
						/>
						{errors.password && (
							<p className="text-sm text-destructive">
								{errors.password.message}
							</p>
						)}
					</div>
					{serverError && (
						<p className="text-sm text-destructive">{serverError}</p>
					)}
					<Button type="submit" disabled={isSubmitting} className="w-full">
						{isSubmitting ? "ログイン中..." : "ログイン"}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}
