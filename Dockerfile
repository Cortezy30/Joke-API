FROM node:20-alpine

WORKDIR /app

# Install dependencies first so this layer is cached unless package*.json changes
COPY package*.json ./
RUN npm ci --omit=dev

# Copy only the application source (node_modules, tests, .git, etc. are
# excluded via .dockerignore)
COPY server.js jokes.js ./

ENV PORT=3000
EXPOSE 3000

# Run as a non-root user rather than the container default of root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

CMD ["node", "server.js"]
