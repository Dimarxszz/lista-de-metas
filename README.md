# Lista de metas
Una aplicación para gestionar metas con prioridades

## Características
- Añadir metas con prioridad (1, 2 o 3)
- Marcar metas como completadas
- Editar o eliminar metas individuales
- Eliminar todas las metas o todas las metas completadas
- Los datos se guardan en SQLite
- Ordenar por prioridad
- No necesita instalar dependencias

## Tecnología
- HTML5, CSS3, Javascript (Vanilla), Python3 y SQLite3

## ¿Cómo ejecutar?
- En terminal ejecutar archivo `servidor.py` con comando: `py backend/servidor.py`
- [Enlace página principal](http://localhost:8000/)
- Principales endpoints:
    - [Lista de metas](http://localhost:8000/metas)
    - [Contador de metas](http://localhost:8000/contador)
    - [Metas completadas](http://localhost:8000/completadas)
    - [Metas por prioridad](http://localhost:8000/metas/prioridad)