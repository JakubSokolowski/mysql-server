FROM node:22-slim

WORKDIR /app
RUN printf '{"name":"mysql-savescum-driver","private":true,"type":"module"}\n' > /app/package.json \
    && npm install --no-audit --no-fund mysql2@3.14.0

COPY savescum.ts /app/savescum.ts
COPY driver.ts /app/driver.ts

ENTRYPOINT ["node", "--experimental-strip-types", "/app/driver.ts"]
