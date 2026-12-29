import hashlib
import os
import shutil
import socket
import subprocess
import sys
import tarfile
import time
import urllib.request
import zipfile
from pathlib import Path
from urllib.parse import unquote, urlsplit

from dotenv import dotenv_values

PROJECT = Path(__file__).resolve().parent
SERVICES = PROJECT / "services"
HOME = Path(os.getenv("ATS_DB_HOME") or Path(PROJECT.anchor) / "ats-db")
PROGRAMS = HOME / "programs"
DATA = HOME / "data"
WINDOWS = os.name == "nt"
BIN = PROGRAMS / "Library" / "bin" if WINDOWS else PROGRAMS / "bin"
EXE = ".exe" if WINDOWS else ""
MINIO_PAGE = 9001
NAMES = ["mysql", "redis", "minio", "mongo", "mailpit"]
PACKAGES = ["mysql-server=9.7.4", "mongodb=8.3.18", "minio-server=2025.10.15.17.29.55", "mailpit=1.35.1"]
MAMBA_URLS = ["https://conda.anaconda.org/conda-forge/win-64/micromamba-2.10.0-1.tar.bz2"]
MAMBA_HASH = "5f16d17c6f363188752199f35792427e5cd3fb273490858213468969091064c9"
REDIS_FILE = "Redis-8.12.2-Windows-x64-msys2.zip"
REDIS_URLS = [
    f"https://github.com/redis-windows/redis-windows/releases/download/8.12.2/{REDIS_FILE}",
    f"https://downloads.sourceforge.net/project/redis-windows.mirror/8.12.2/{REDIS_FILE}",
]
REDIS_HASH = "885bbe7c561448d65b7330a74b173a215a9003ef6299eaf765d6e0f9f775c16a"
NEEDS = {
    "auth": ["MYSQL_URL", "REDIS_URL", "JWT_SECRET"],
    "profile": ["MYSQL_URL", "JWT_SECRET", "MINIO_USER", "MINIO_PASSWORD"],
    "job": ["MYSQL_URL", "JWT_SECRET"],
    "application": ["MYSQL_URL", "REDIS_URL", "JWT_SECRET"],
    "notification": ["REDIS_URL"],
    "ats": ["MONGO_URL", "JWT_SECRET"],
}


def fail(message):
    print(f"\nSTOP: {message}")
    sys.exit(1)


def nearest_env(service):
    folder = SERVICES / service / "app"
    for parent in [folder, *folder.parents]:
        if (parent / ".env").is_file():
            return parent / ".env"
    return None


def service_values(service):
    if service not in ("auth", "notification"):
        path = nearest_env(service)
        return dotenv_values(path) if path else {}
    values = {}
    folder = SERVICES / service / "app"
    for parent in [folder, *folder.parents]:
        for key, value in dotenv_values(parent / ".env").items():
            values.setdefault(key, value)
    return values


def settings():
    values, problems = {}, []
    for service, keys in NEEDS.items():
        found = service_values(service)
        if service == "profile":
            values["MINIO_ENDPOINT"] = found.get("MINIO_ENDPOINT") or "localhost:9000"
        for key in keys:
            value = found.get(key)
            if not value:
                problems.append(f"{service}: {key} is missing")
            elif key in values and values[key] != value:
                problems.append(f"{service}: {key} is different from the other services")
            else:
                values[key] = value
    if problems:
        fail("please fix these lines in .env first:\n  " + "\n  ".join(problems))
    result = {"minio": {"port": int(values["MINIO_ENDPOINT"].rsplit(":", 1)[1]),
                        "user": values["MINIO_USER"], "password": values["MINIO_PASSWORD"]},
              "mailpit": {"port": 1025}}
    for name, key in [("mysql", "MYSQL_URL"), ("redis", "REDIS_URL"), ("mongo", "MONGO_URL")]:
        url = urlsplit(values[key])
        if url.hostname not in ("localhost", "127.0.0.1"):
            fail(f"{key} does not point to this PC")
        default = {"mysql": 3306, "redis": 6379, "mongo": 27017}[name]
        result[name] = {"port": url.port or default, "user": unquote(url.username or ""),
                        "password": unquote(url.password or "")}
    if not result["mysql"]["password"] or not result["mongo"]["password"]:
        fail("MYSQL_URL or MONGO_URL has no password")
    for name, port in [("mysql", 3306), ("mongo", 27017)]:
        if result[name]["port"] == port:
            fail(f"{name} uses port {port} in .env, which belongs to the old program on this PC")
    return result


def answers(name, port):
    if name != "mysql":
        return is_open(port)
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=2) as connection:
            return len(connection.recv(200)) > 4
    except OSError:
        return False


def is_open(port):
    for host in ("127.0.0.1", "::1"):
        try:
            with socket.create_connection((host, port), timeout=1):
                return True
        except OSError:
            continue
    return False


def can_use(port):
    if is_open(port):
        return False
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            if not WINDOWS:
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind(("127.0.0.1", port))
        return True
    except OSError:
        return False


def addresses():
    try:
        with socket.socket(socket.AF_INET6, socket.SOCK_STREAM) as probe:
            probe.bind(("::1", 0))
        return ["127.0.0.1", "::1"]
    except OSError:
        return ["127.0.0.1"]


def program(name):
    if name == "redis":
        found = sorted(PROGRAMS.glob("redis/**/redis-server.exe")) if WINDOWS else [BIN / "redis-server"]
        return found[0] if found else PROGRAMS / "redis" / "redis-server.exe"
    if name == "minio" and WINDOWS:
        return PROGRAMS / "minio.exe"
    return BIN / {"mysql": "mysqld", "mongo": "mongod", "minio": "minio", "mailpit": "mailpit"}[name]


def with_exe(path):
    return Path(f"{path}{EXE}") if path.suffix != ".exe" else path


def environment():
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith("MINIO_")}
    temp = HOME / "temp"
    temp.mkdir(parents=True, exist_ok=True)
    env.update({"TEMP": str(temp), "TMP": str(temp), "TMPDIR": str(temp)})
    if WINDOWS:
        folders = [str(PROGRAMS), str(BIN), str(PROGRAMS / "Library" / "lib")]
        env["PATH"] = os.pathsep.join([*folders, env.get("PATH", "")])
    return env


def command(name, config):
    port = config[name]["port"]
    data = DATA / name
    env = environment()
    if name == "mysql":
        base = PROGRAMS / "Library" if WINDOWS else PROGRAMS
        args = ["--no-defaults", f"--basedir={base}", f"--datadir={data}", f"--tmpdir={HOME / 'temp'}", f"--port={port}",
                f"--bind-address={','.join(addresses())}", "--mysqlx=OFF", "--performance-schema=OFF",
                "--innodb-buffer-pool-size=64M", "--skip-log-bin", "--console"]
        if not WINDOWS:
            args += [f"--socket={HOME}/mysql.sock", "--user=root"]
    elif name == "redis":
        args = ["--port", str(port), "--bind", *addresses(), "--maxmemory", "64mb",
                "--maxmemory-policy", "noeviction", "--save", "", "--appendonly", "no"]
        if config[name]["password"]:
            args += ["--requirepass", config[name]["password"]]
    elif name == "minio":
        env["MINIO_ROOT_USER"] = config[name]["user"]
        env["MINIO_ROOT_PASSWORD"] = config[name]["password"]
        env["MINIO_UPDATE"] = "off"
        args = ["server", str(data), "--address", f"localhost:{port}"]
        if can_use(MINIO_PAGE):
            env["MINIO_BROWSER"] = "on"
            env["MINIO_BROWSER_LOGIN_ANIMATION"] = "off"
            args += ["--console-address", f"localhost:{MINIO_PAGE}"]
        else:
            env["MINIO_BROWSER"] = "off"
    elif name == "mongo":
        args = ["--dbpath", str(data), "--port", str(port), "--bind_ip", ",".join(addresses()),
                "--wiredTigerCacheSizeGB", "0.25", "--auth", "--quiet"]
        if "::1" in addresses():
            args.append("--ipv6")
    else:
        args = ["--smtp", "localhost:1025", "--listen", "localhost:8025", "--disable-version-check"]
    return [str(with_exe(program(name))), *args], env, data


def launch(name, config, extra=()):
    args, env, data = command(name, config)
    data.mkdir(parents=True, exist_ok=True)
    log = open(HOME / f"{name}.log", "ab")
    return subprocess.Popen([*args, *extra], cwd=data, env=env, stdout=log, stderr=log, stdin=subprocess.DEVNULL)


def wait_open(name, port, process=None, seconds=120):
    end = time.time() + seconds
    while time.time() < end:
        if process and process.poll() is not None:
            fail(f"{name} stopped by itself. Send me the last lines of {HOME / (name + '.log')}")
        if answers(name, port):
            return
        time.sleep(0.5)
    fail(f"{name} did not answer after {seconds} seconds")


def stop(process, asked=False):
    try:
        if not asked:
            process.terminate()
        process.wait(30)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()


def check(config):
    print(f"Folder: {HOME}")
    drives = dict.fromkeys([os.getenv("SystemDrive", "C:") + "\\", HOME.anchor] if WINDOWS else ["/"])
    for drive in drives:
        print(f"Free space on {drive} {shutil.disk_usage(drive).free / 1024 ** 3:.1f} GB")
    for name in NAMES:
        port = config[name]["port"]
        print(f"{name}: port {port} {'IN USE' if is_open(port) else 'free'}")
    print(".env: OK, no change needed")


def download(urls, target, expected):
    print(f"Downloading {target.name}")
    for url in urls:
        try:
            with urllib.request.urlopen(url, timeout=60) as response, open(target, "wb") as file:
                shutil.copyfileobj(response, file)
        except OSError as error:
            print(f"  {url.split('/')[2]}: {error}")
            continue
        if hashlib.sha256(target.read_bytes()).hexdigest() == expected:
            return
        print(f"  {url.split('/')[2]}: the file is not the expected one")
    target.unlink(missing_ok=True)
    fail(f"could not download {target.name}. Check the internet and run this again")


def install():
    PROGRAMS.mkdir(parents=True, exist_ok=True)
    if not WINDOWS:
        return
    if not (HOME / "installed.txt").is_file():
        mamba = HOME / "micromamba.exe"
        if not mamba.is_file():
            archive = HOME / "micromamba.tar.bz2"
            download(MAMBA_URLS, archive, MAMBA_HASH)
            with tarfile.open(archive) as file:
                mamba.write_bytes(file.extractfile("Library/bin/micromamba.exe").read())
            archive.unlink()
        print("Downloading MySQL, MongoDB, MinIO and Mailpit (about 200 MB)")
        root = HOME / "cache"
        env = {**environment(), "CONDA_PKGS_DIRS": str(root / "pkgs")}
        subprocess.run([str(mamba), "create", "-y", "-r", str(root), "-p", str(PROGRAMS), "--override-channels",
                        "-c", "conda-forge", "--no-rc", *PACKAGES], env=env, check=True)
        (HOME / "installed.txt").write_text("ok")
        shutil.rmtree(root, ignore_errors=True)
    if not with_exe(program("redis")).is_file():
        archive = HOME / "redis.zip"
        download(REDIS_URLS, archive, REDIS_HASH)
        with zipfile.ZipFile(archive) as file:
            file.extractall(PROGRAMS / "redis")
        archive.unlink()


def verify_mysql(config):
    folder = SERVICES / "auth" / ".venv"
    python = folder / "Scripts" / "python.exe" if WINDOWS else folder / "bin" / "python"
    code = ("import os, pymysql; pymysql.connect(host='localhost', port=int(os.environ['P']), "
            "user=os.environ['U'], password=os.environ['W']).cursor().execute('SHUTDOWN')")
    env = {**os.environ, "P": str(config["mysql"]["port"]), "U": config["mysql"]["user"],
           "W": config["mysql"]["password"]}
    result = subprocess.run([str(python), "-c", code], env=env, capture_output=True, text=True)
    if result.returncode:
        fail("MySQL started, but the test login did not work:\n" + result.stderr[-300:])


def setup_mysql(config):
    done = HOME / "mysql-ready.txt"
    if done.is_file():
        return
    print("Preparing MySQL")
    data = DATA / "mysql"
    if data.exists():
        shutil.rmtree(data)
    args, env, _ = command("mysql", config)
    data.mkdir(parents=True)
    with open(HOME / "mysql.log", "ab") as log:
        subprocess.run([*args, "--initialize-insecure"], env=env, stdout=log, stderr=log, check=True)
    password = config["mysql"]["password"].replace("\\", "\\\\").replace("'", "\\'")
    script = HOME / "first-start.sql"
    user = config["mysql"]["user"]
    lines = [f"ALTER USER 'root'@'localhost' IDENTIFIED BY '{password}';"]
    if user != "root":
        lines += [f"CREATE USER '{user}'@'localhost' IDENTIFIED BY '{password}';",
                  f"GRANT ALL ON *.* TO '{user}'@'localhost' WITH GRANT OPTION;"]
    script.write_text("\n".join(lines) + "\n", encoding="utf-8")
    process = launch("mysql", config, [f"--init-file={script}"])
    try:
        wait_open("mysql", config["mysql"]["port"], process)
        verify_mysql(config)
        stop(process, asked=True)
    finally:
        stop(process)
        script.unlink()
    done.write_text("ok")


def setup_mongo(config):
    from pymongo import MongoClient
    from pymongo.errors import ConnectionFailure, OperationFailure
    done = HOME / "mongo-ready.txt"
    if done.is_file():
        return
    print("Preparing MongoDB")
    data = DATA / "mongo"
    if data.exists():
        shutil.rmtree(data)
    process = launch("mongo", config)
    try:
        wait_open("mongo", config["mongo"]["port"], process)
        client = MongoClient("127.0.0.1", config["mongo"]["port"], serverSelectionTimeoutMS=30000)
        client.admin.command("createUser", config["mongo"]["user"], pwd=config["mongo"]["password"],
                             roles=[{"role": "root", "db": "admin"}], writeConcern={"w": 1, "j": True})
        client.close()
        check_client = MongoClient("127.0.0.1", config["mongo"]["port"], username=config["mongo"]["user"],
                                   password=config["mongo"]["password"])
        check_client.admin.command("listDatabases")
        try:
            check_client.admin.command("shutdown")
        except ConnectionFailure:
            pass
        check_client.close()
        stop(process, asked=True)
    except OperationFailure as error:
        fail(f"MongoDB refused the new user: {error.code}")
    finally:
        stop(process)
    done.write_text("ok")


def setup(config):
    HOME.mkdir(parents=True, exist_ok=True)
    busy = [f"{n} (port {config[n]['port']})" for n in NAMES if is_open(config[n]["port"])]
    if busy:
        fail("these ports are in use: " + ", ".join(busy) + ". Close Docker Desktop first")
    if not (HOME / "installed.txt").is_file() and shutil.disk_usage(HOME).free < 3 * 1024 ** 3:
        fail(f"{HOME.anchor} needs 3 GB of free space")
    install()
    setup_mysql(config)
    setup_mongo(config)
    print("\nDONE. The databases are ready to use.")


def run(names, config):
    if not (HOME / "mysql-ready.txt").is_file() or not (HOME / "mongo-ready.txt").is_file():
        fail("the setup is not finished yet")
    processes, asked = {}, False
    for name in names:
        port = config[name]["port"]
        if is_open(port):
            print(f"{name}: port {port} is already in use, not started again")
            continue
        processes[name] = launch(name, config)
    try:
        for name, process in processes.items():
            wait_open(name, config[name]["port"], process)
            print(f"{name}: ready")
            if name == "minio":
                if "--console-address" in process.args:
                    print(f"minio page: http://localhost:{MINIO_PAGE}")
                else:
                    print(f"minio page: OFF, port {MINIO_PAGE} is used by another program. The website still works")
        print("\nKeep this window open. Press Ctrl + C to stop.")
        while processes:
            for name, process in list(processes.items()):
                if process.poll() is not None:
                    print(f"{name}: STOPPED. Send me the last lines of {HOME / (name + '.log')}")
                    del processes[name]
            time.sleep(2)
    except KeyboardInterrupt:
        asked = WINDOWS
        print("Stopping")
    finally:
        for process in processes.values():
            stop(process, asked)


def main():
    action, names = (sys.argv[1] if len(sys.argv) > 1 else "check"), sys.argv[2:]
    if any(name not in NAMES for name in names):
        fail("unknown name, use: " + ", ".join(NAMES))
    config = settings()
    if action == "check":
        check(config)
    elif action == "setup":
        setup(config)
    elif action == "run":
        run(names or NAMES[:3], config)
    elif action == "wait":
        for name in names:
            wait_open(name, config[name]["port"])
    else:
        fail("use check, setup, run or wait")


if __name__ == "__main__":
    main()