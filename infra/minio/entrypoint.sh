#!/bin/sh
set -eu
export MINIO_ROOT_PASSWORD="$(cat /run/storage/password)"
exec minio "$@"
