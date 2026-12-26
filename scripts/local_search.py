"""Publish a separate Material search index for each language."""
import json
from pathlib import Path

from mkdocs.plugins import event_priority


@event_priority(-110)
def on_post_build(config):
    # static-i18n calls post_build recursively, then writes its combined index.
    i18n = config.plugins["i18n"]
    if i18n.building:
        return
    root = Path(config.site_dir)
    index = json.loads((root / "search/search_index.json").read_text(encoding="utf-8"))
    locales = i18n.build_languages
    default = i18n.default_language
    grouped = {locale: [] for locale in locales}
    for doc in index["docs"]:
        prefix, _, path = doc["location"].partition("/")
        if prefix in grouped and prefix != default:
            doc["location"] = path
            grouped[prefix].append(doc)
        else:
            grouped[default].append(doc)

    for locale, docs in grouped.items():
        dest = root if locale == default else root / locale
        (dest / "search").mkdir(exist_ok=True)
        data = {"config": dict(index["config"], lang=[locale]), "docs": docs}
        (dest / "search/search_index.json").write_text(json.dumps(data), encoding="utf-8")
