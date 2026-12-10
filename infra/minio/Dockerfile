FROM golang:1.24.8-bookworm AS build
WORKDIR /src
ADD https://github.com/minio/minio.git#9e49d5e7a648f00e26f2246f4dc28e6b07f8c84a /src
RUN CGO_ENABLED=0 go build -trimpath -o /out/minio .

FROM alpine:3.22.2
COPY --from=build /out/minio /usr/local/bin/minio
COPY --from=build /src/LICENSE /usr/share/licenses/minio/LICENSE
COPY entrypoint.sh /entrypoint.sh
ENTRYPOINT ["sh", "/entrypoint.sh"]
