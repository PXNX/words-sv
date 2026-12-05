# Build the bot binary. Run from the repo root:
#   docker build -f bot/Dockerfile -t ptb-words .
# Or pass the app version explicitly:
#   docker build -f bot/Dockerfile --build-arg APP_VERSION=1.2.3 -t ptb-words .
FROM rust:1-slim AS builder
ARG APP_VERSION
WORKDIR /app
RUN apt-get update \
 && apt-get install -y --no-install-recommends pkg-config ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY bot/Cargo.toml bot/Cargo.lock ./bot/
COPY bot/src ./bot/src
WORKDIR /app/bot
RUN cargo build --release --locked

FROM debian:trixie-slim
ARG APP_VERSION
ENV APP_VERSION=${APP_VERSION}
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /app/bot/target/release/ptb-words /usr/local/bin/ptb-words
COPY bot/res ./res
ENV RES_PATH=/app/res
ENTRYPOINT ["/usr/local/bin/ptb-words"]
