FROM node:22-alpine

WORKDIR /app

# Install production dependencies first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source
COPY index.js telegramBot.js ./
COPY controllers ./controllers
COPY db ./db
COPY middleware ./middleware
COPY models ./models
COPY routes ./routes
COPY scripts ./scripts
COPY service ./service
COPY utils ./utils

# Ensure uploads directory exists for volume mount
RUN mkdir -p /app/uploads

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/ >/dev/null 2>&1 || exit 1

CMD ["npm", "start"]
