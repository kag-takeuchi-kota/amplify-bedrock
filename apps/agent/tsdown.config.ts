import { defineConfig } from "tsdown";

export default defineConfig({
	inputOptions: {
		input: "src/main.ts",
	},
	outDir: "dist",
	format: ["esm"],
	outExtensions: () => ({
		js: ".mjs",
		dts: ".ts",
	}),
	dts: {
		enabled: true,
		entry: "src/main.ts",
	},
});
