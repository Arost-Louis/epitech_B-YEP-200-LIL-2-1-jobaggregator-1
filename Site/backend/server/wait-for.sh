#!/bin/sh

set -e

host="$1"
port="$2"
shift 2
cmd="$@"

until nc -z "$host" "$port"; do
  >&2 echo "⏳ MySQL non prêt ($host:$port)..."
  sleep 1
done

>&2 echo "✅ MySQL est prêt !"
exec $cmd