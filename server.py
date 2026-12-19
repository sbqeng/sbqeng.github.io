"""Local development server that behaves like GitHub Pages.

It serves the files of this repository as they are. For an address that is not a file (such as /resume)
it answers 404 with 404.html, exactly like GitHub Pages; that page then sends section names to /?s=resume.
Start it with `python server.py` and open http://127.0.0.1:5000 (needs `pip install flask`).
"""
from pathlib import Path

from flask import Flask, send_from_directory
from werkzeug.exceptions import NotFound

ROOT = Path(__file__).resolve().parent

# Static files are served by the catch-all route below, so Flask's own /static route is switched off.
app = Flask(__name__, static_folder=None)


def is_hidden(path: str) -> bool:
    """GitHub Pages never publishes dotfiles or dot-folders such as .git; neither do we."""
    return any(part.startswith(".") for part in path.split("/"))


@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def serve(path: str):
    """Returns the file, or the 404 page with a real 404 status when there is no such file."""
    try:
        if is_hidden(path):
            raise NotFound()
        return send_from_directory(ROOT, path)
    except NotFound:
        response = send_from_directory(ROOT, "404.html")
        response.status_code = 404
        return response


if __name__ == "__main__":
    app.run(debug=True)
