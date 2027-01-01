import asyncio
import gc
import os
import signal
import subprocess
import sys
import time

SERVICES = {
    "auth": 8012,
    "profile": 8013,
    "job": 8014,
    "application": 8015,
    "notification": 8016,
    "ats": 8011,
}
USES_MYSQL = {"auth", "profile", "job", "application"}
CA_FILE = os.getenv("MYSQL_CA", "/etc/ssl/certs/ca-certificates.crt")
RESTART_SECONDS = 5

def load_shared_packages() -> None:
    import cryptography
    import dotenv
    import fastapi
    import httpx
    import jwt
    import pydantic
    import pymysql
    import redis
    import sqlalchemy.dialects.mysql.pymysql
    import sqlalchemy.orm
    import uvicorn

    gc.freeze()

def use_tls() -> None:
    from sqlalchemy import event
    from sqlalchemy.engine import Engine

    @event.listens_for(Engine, "do_connect")
    def add_tls(dialect, record, args, params):
        params["ssl"] = {"ca": CA_FILE}

async def serve(name: str, port: int) -> None:
    import uvicorn
    from anyio.to_thread import current_default_thread_limiter

    if name == "ats":
        current_default_thread_limiter().total_tokens = 1
    config = uvicorn.Config("app.main:app", host="127.0.0.1", port=port, access_log=False)
    await uvicorn.Server(config).serve()

def start_service(name: str) -> int:
    pid = os.fork()
    if pid:
        return pid
    signal.signal(signal.SIGTERM, signal.SIG_DFL)
    folder = f"/srv/services/{name}"
    os.chdir(folder)
    sys.path.insert(0, folder)
    if name in USES_MYSQL:
        use_tls()
    asyncio.run(serve(name, SERVICES[name]))
    os._exit(1)

def main() -> None:
    load_shared_packages()
    redis = ["redis-server", "--save", "", "--appendonly", "no", "--bind", "127.0.0.1", "--maxmemory", "20mb"]
    nginx = ["nginx", "-c", "/srv/nginx.conf"]
    helpers = {subprocess.Popen(redis).pid: "Redis", subprocess.Popen(nginx).pid: "nginx"}
    running = {start_service(name): name for name in SERVICES}

    def stop(*_) -> None:
        for pid in [*running, *helpers]:
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
        os._exit(0)

    signal.signal(signal.SIGTERM, stop)
    while True:
        pid, status = os.wait()
        code = os.waitstatus_to_exitcode(status)
        if pid in helpers:
            raise SystemExit(f"{helpers[pid]} stopped with exit code {code}")
        name = running.pop(pid, None)
        if name is None:
            continue
        print(f"{name} stopped with exit code {code}, starting it again in {RESTART_SECONDS} seconds")
        time.sleep(RESTART_SECONDS)
        running[start_service(name)] = name

if __name__ == "__main__":
    main()