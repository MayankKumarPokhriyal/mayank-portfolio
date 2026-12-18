"""Print distinct HTTPS navigation links from the rendered HTML on stdin."""

import sys
from html.parser import HTMLParser
from urllib.parse import urldefrag


class OutboundLinks(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.urls: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag != "a":
            return
        for name, value in attrs:
            if name == "href" and value and value.startswith("https://"):
                self.urls.add(urldefrag(value).url)


if __name__ == "__main__":
    parser = OutboundLinks()
    parser.feed(sys.stdin.read())
    parser.close()
    for url in sorted(parser.urls):
        print(url)
