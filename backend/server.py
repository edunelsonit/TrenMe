import json
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend"
DATABASE = ROOT / "database" / "waec_cass" / "CassOffline32.db"


def connect():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def rows(connection, sql, parameters=()):
    return [dict(row) for row in connection.execute(sql, parameters).fetchall()]


def json_response(handler, status, payload):
    body = json.dumps(payload, default=str).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


class TrenMeHandler(BaseHTTPRequestHandler):
    def do_HEAD(self):
        path = urlparse(self.path).path
        if path == "/":
            path = "/index.html"
        target = (FRONTEND / path.lstrip("/")).resolve()
        if FRONTEND.resolve() not in target.parents or not target.is_file():
            self.send_error(404)
            return
        content_types = {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "text/javascript",
            ".png": "image/png",
            ".jpg": "image/jpeg",
        }
        self.send_response(200)
        self.send_header("Content-Type", content_types.get(target.suffix, "application/octet-stream"))
        self.send_header("Content-Length", str(target.stat().st_size))
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path
        if path.startswith("/api/"):
            self.handle_api(path)
            return

        if path == "/":
            path = "/index.html"
        target = (FRONTEND / path.lstrip("/")).resolve()
        if FRONTEND.resolve() not in target.parents or not target.is_file():
            self.send_error(404)
            return

        content_types = {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "text/javascript",
            ".png": "image/png",
            ".jpg": "image/jpeg",
        }
        body = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_types.get(target.suffix, "application/octet-stream"))
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def handle_api(self, path):
        with connect() as connection:
            if path == "/api/state":
                payload = {
                    "school": rows(connection, "SELECT * FROM SchoolsTbl WHERE DefaultSchool = 1 LIMIT 1")[0],
                    "session": rows(connection, "SELECT ExamYear, AcademicSession FROM ExamYearTbl WHERE IsCurrentSession = 1 ORDER BY ExamYear DESC LIMIT 1")[0],
                    "states": rows(connection, "SELECT StateRegionCode, StateRegion FROM StatesRegionTbl WHERE CountryCode = '4' ORDER BY StateRegion"),
                    "sexes": rows(connection, "SELECT SexCode, SexDesc FROM SexTbl"),
                    "disabilities": rows(connection, "SELECT DisabilityCode, DisabilityDescription FROM DisabilityTbl"),
                    "subjects": rows(connection, "SELECT SubjectCode, SubjectName FROM SubjectsTbl WHERE IsActive = 1 ORDER BY SubjectName"),
                    "students": rows(connection, "SELECT CASSRefNo, SexCode, DOB, CandName, DisabilityCode, SchoolNo, Emailaddress, TelephoneNo, SessionYearId FROM CandBioDataTbl"),
                }
                json_response(self, 200, payload)
                return

            if path == "/api/schemas":
                tables = rows(connection, "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
                result = {}
                for table in tables:
                    name = table["name"].replace("'", "''")
                    result[table["name"]] = rows(connection, f"PRAGMA table_info('{name}')")
                json_response(self, 200, result)
                return

        json_response(self, 404, {"error": "API endpoint not found"})

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8080), TrenMeHandler)
    print("TrenMe prototype running at http://127.0.0.1:8080")
    server.serve_forever()
