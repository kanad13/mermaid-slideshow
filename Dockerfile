# Serves the offline package with its Python launcher. Build `offline-package/` first with
# `npm run build:offline`.
FROM python:3.14-alpine

WORKDIR /app
COPY offline-package/ .

# The launcher only reads static files, so it runs without root privileges.
USER nobody

EXPOSE 3000

# A container must listen on its own interface for `docker run -p` to reach it. Publish the port as
# `127.0.0.1:3000:3000` to keep it on the host computer.
CMD ["python3", "start-server.py", "--host", "0.0.0.0", "--no-browser"]
