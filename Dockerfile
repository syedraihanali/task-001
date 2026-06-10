FROM oven/bun:1

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

# Copy the rest of the app and build
COPY . .
RUN bun run build

EXPOSE 3000

CMD ["bun", "start"]
