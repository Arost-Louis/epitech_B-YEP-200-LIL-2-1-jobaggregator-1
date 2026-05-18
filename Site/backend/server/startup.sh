#!/bin/sh

node /app/import_admin_role.js
node /app/import_jobs.js &
node /app/server/server.js
