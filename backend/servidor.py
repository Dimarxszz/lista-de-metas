import sqlite3, json
from http.server import HTTPServer, SimpleHTTPRequestHandler

conexion = sqlite3.connect("data/metas.db")
conexion.execute(
    "CREATE TABLE IF NOT EXISTS metas (nombre TEXT, prioridad INTEGER, completada INTEGER DEFAULT 0)"
)
conexion.commit()

# * Funciones SQL (BD)


def mostrar_lista(query):
    lista = conexion.execute(query).fetchall()
    objetos = []
    for i in lista:
        objetos.append(
            {"id": i[0], "nombre": i[1], "prioridad": i[2], "completada": i[3]}
        )
    return objetos


def mostrar_datos():
    query = "SELECT rowid, * FROM metas"
    return mostrar_lista(query)


def mostrar_completadas():
    query = "SELECT rowid, * FROM metas WHERE completada = 1"
    return mostrar_lista(query)


def mostrar_datos_ordenados_prioridad():
    query = "SELECT rowid, * FROM metas ORDER BY prioridad"
    return mostrar_lista(query)


def agregar_meta(nombre, prioridad):
    conexion.execute(
        "INSERT INTO metas (nombre, prioridad) VALUES (?, ?)", (nombre, prioridad)
    )


def borrar_meta(id):
    conexion.execute("DELETE FROM metas WHERE rowid = ?", (id,))


def borrar_metas_completadas():
    conexion.execute("DELETE FROM metas WHERE completada = 1")


def borrar_metas():
    conexion.execute("DELETE FROM metas")


def alternar_completada(id):
    conexion.execute(
        "UPDATE metas SET completada = 1 - completada WHERE rowid = ?", (id,)
    )


def editar_meta(nuevo_nombre, prioridad, id):
    conexion.execute(
        "UPDATE metas SET nombre = ?, prioridad = ? WHERE rowid = ?",
        (nuevo_nombre, prioridad, id),
    )


# * Respuestas HTML


class Manejador(SimpleHTTPRequestHandler):

    def responder_json(self, datos):
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(datos).encode())  # Objeto Python -> texto JSON

    def do_GET(self):
        rutas_permitidas = {
            "/frontend/",
            "/frontend/index.html",
            "/frontend/app.js",
            "/frontend/styles.css",
        }
        if self.path == "/metas":
            self.responder_json(mostrar_datos())
        elif self.path == "/contador":
            self.responder_json({"total": len(mostrar_datos())})
        elif self.path == "/completadas":
            self.responder_json({"completadas": mostrar_completadas()})
        elif self.path == "/metas/prioridad":
            self.responder_json(mostrar_datos_ordenados_prioridad())
        else:
            if self.path == "/":
                self.send_response(302)
                self.send_header("Location", "/frontend/")
                self.end_headers()
                return
            elif self.path in rutas_permitidas:
                super().do_GET()
            else:
                self.send_error(404)

    def do_POST(self):
        if self.path == "/metas":
            largo = int(self.headers["Content-Length"])
            datos = json.loads(self.rfile.read(largo))  # Texto JSON -> objeto Python
            agregar_meta(datos["nombre"], datos["prioridad"])
            conexion.commit()
            self.send_response(200)
            self.end_headers()

    def do_DELETE(self):
        partes = self.path.split("/")  # "/metas/9" → ["", "metas", "9"]
        if partes[1] == "metas":
            if partes[-1] == "completadas":
                borrar_metas_completadas()
            elif partes[-1] == "todas":
                borrar_metas()
            else:
                id = int(partes[-1])
                borrar_meta(id)
        conexion.commit()
        self.send_response(200)
        self.end_headers()

    def do_PATCH(self):
        partes = self.path.split("/")  # "/metas/9" → ["", "metas", "9"]
        if partes[1] == "metas":
            id = int(partes[-1])
            alternar_completada(id)
        conexion.commit()
        self.send_response(200)
        self.end_headers()

    def do_PUT(self):
        partes = self.path.split("/")  # "/metas/9" → ["", "metas", "9"]
        if partes[1] == "metas":
            id = int(partes[-1])
            largo = int(self.headers["Content-Length"])
            datos = json.loads(self.rfile.read(largo))  # Texto JSON -> objeto Python
            editar_meta(datos["nombre"], datos["prioridad"], id)
        conexion.commit()
        self.send_response(200)
        self.end_headers()


HTTPServer(("localhost", 8000), Manejador).serve_forever()
