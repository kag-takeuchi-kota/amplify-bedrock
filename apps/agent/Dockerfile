FROM node:24-slim AS base

ENV NODE_ENV=production

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app

FROM base AS deps

# Copy top level package files for dependency installation
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./

# Copy app package.json files
COPY apps/agent/package.json ./apps/agent/

# Copy shared packages
COPY packages/typescript-config ./packages/typescript-config

# Install dependencies
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

FROM deps AS builder

# Copy app source files for building
COPY apps/agent /app/apps/agent
COPY --from=deps /app/apps/agent/node_modules /app/apps/agent/node_modules

# Build the agent application
RUN pnpm agent run build

FROM base AS agent

COPY --from=builder /app/apps/agent/.mastra/output .

EXPOSE 8080

ENTRYPOINT ["npm", "start"]