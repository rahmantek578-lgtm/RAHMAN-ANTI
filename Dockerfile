FROM node:22-bookworm-slim

WORKDIR /app

# ffmpeg is needed to convert short videos into animated WhatsApp stickers.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg git \
    && git config --global url."https://github.com/".insteadOf "ssh://git@github.com/" \
    && git config --global --add url."https://github.com/".insteadOf "git@github.com:" \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install --omit=dev
COPY . .

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]
