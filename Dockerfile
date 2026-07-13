# Stage 1: Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Install all dependencies (including devDependencies for building)
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Build the client and compile the server code to dist/
RUN npm run build


# Stage 2: Runtime stage
FROM node:20-alpine AS runner

WORKDIR /app

# Set production environment and default port
ENV NODE_ENV=production
ENV PORT=3000

# Copy package descriptors
COPY package*.json ./

# Install only production dependencies to keep the image slim
RUN npm ci --omit=dev

# Copy compiled assets and server binary from the builder stage
COPY --from=builder /app/dist ./dist

# Create uploads directory and ensure correct permissions
RUN mkdir -p uploads && \
    chown -R node:node /app

# Use non-root node user for enhanced security in production
USER node

# Expose the application port
EXPOSE 3000

# Run the compiled server directly to properly handle OS signals (SIGTERM, etc.)
CMD ["node", "dist/server.cjs"]
