FROM node:24-bookworm-slim

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    curl \
    python3 \
    make \
    g++ \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install DeepSeek Harness and dsh-login plugin
RUN npm install -g @deepseek-ai/dsh@0.2.3-alpha.2 @islibaodong/dsh-login@0.3.20

COPY patch-en.js /app/patch-en.js
RUN node /app/patch-en.js

ENV DSH_HOME=/data/.dsh
VOLUME ["/data"]

EXPOSE 3080

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
CMD ["dsh", "--profile", "web", "--no-open", "--host", "0.0.0.0", "--port", "3080", "--public-url", "https://z.lab.wargaplus.id/", "--trusted-host", "z.lab.wargaplus.id"]
