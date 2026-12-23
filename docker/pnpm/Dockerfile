FROM node:22-alpine
RUN npm install -g pnpm@12.30.1
WORKDIR /app
ENV PNPM_STORE_DIR=/pnpm/store
ENTRYPOINT ["pnpm"]
