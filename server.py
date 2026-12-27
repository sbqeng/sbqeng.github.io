"""Local development server that behaves like GitHub Pages.

It serves the built site: run `npm run build` first, and again after each change. Like GitHub Pages it also finds `name.html` for `/name`
(so `/index` shows the home page). For any other address (such as /resume) it answers 404 with 404.html;
that page then sends section names to /?s=resume. Broken percent codes answer 404 here, 400 on GitHub Pages.
Start it with `python server.py` and open http://127.0.0.1:5000 (needs `pip install flask`).
"""
from pathlib import Path

from flask import Flask, send_from_directory
from werkzeug.exceptions import NotFound

ROOT = Path(__file__).resolve().parent / "_site"

# Static files are served by the catch-all route below, so Flask's own /static route is switched off.
app = Flask(__name__, static_folder=None)


def is_hidden(path: str) -> bool:
    """GitHub Pages never publishes dotfiles or dot-folders such as .git; neither do we."""
    return any(part.startswith(".") for part in path.split("/"))


@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def serve(path: str):
    """Returns the file, or the 404 page with a real 404 status when there is no such file."""
    if not is_hidden(path):
        for candidate in (path, path + ".html"):
            try:
                return send_from_directory(ROOT, candidate)
            except NotFound:
                continue
    response = send_from_directory(ROOT, "404.html")
    response.status_code = 404
    return response


if __name__ == "__main__":
    app.run(debug=True)
