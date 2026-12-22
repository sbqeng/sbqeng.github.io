"""Tests for server.py, the local development server. Run with: python -m unittest discover tests/flask_server"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from server import app  # noqa: E402


class LocalServerTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_home_page_is_the_real_index_file(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'id="mission"', response.data)

    def test_site_files_are_served_with_the_right_type(self):
        response = self.client.get("/static/assets/js/routes.js")
        self.assertEqual(response.status_code, 200)
        self.assertIn("javascript", response.content_type)

    def test_section_address_gets_the_redirect_page_with_status_404(self):
        for address in ["/resume", "/mission", "/RESUME"]:
            with self.subTest(address=address):
                response = self.client.get(address)
                self.assertEqual(response.status_code, 404)
                self.assertIn(b"routes.js", response.data)

    def test_unknown_address_shows_the_404_page(self):
        for address in ["/does-not-exist", "/resume/extra", "/a/b/c", "/%", "/%00", "/%E0%A4%A"]:
            with self.subTest(address=address):
                response = self.client.get(address)
                self.assertEqual(response.status_code, 404)
                self.assertIn(b"Back to the website", response.data)

    def test_name_without_html_finds_the_page_like_github_pages(self):
        for address in ["/index", "/index.html"]:
            with self.subTest(address=address):
                response = self.client.get(address, follow_redirects=True)  # Flask may redirect /index.html to /
                self.assertEqual(response.status_code, 200)
                self.assertIn(b'id="mission"', response.data)

    def test_hidden_and_outside_files_are_not_served(self):
        for address in ["/.git/config", "/.git/HEAD", "/../etc/passwd", "/%2e%2e/%2e%2e/etc/passwd", "/.github/workflows/tests.yml"]:
            with self.subTest(address=address):
                response = self.client.get(address)
                self.assertEqual(response.status_code, 404)
                self.assertNotIn(b"[core]", response.data)
                self.assertNotIn(b"root:x:", response.data)


if __name__ == "__main__":
    unittest.main()
