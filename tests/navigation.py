"""Smoke-test the packaged site without a server. Run after npm run offline."""

import os
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

HTML = Path(__file__).resolve().parents[1] / "offline/Prepare.html"
SITE = "http://localhost/Prepare.html"


def check(page):
    page.goto(SITE + "#/practice")
    page.locator('#library a[href="#/topics/spring"]').click()
    page.get_by_role("button", name="Spring Security", exact=True).click()
    chapter = page.get_by_label("Chapter", exact=True)
    chapter.select_option("csrf")
    page.locator("#question-csrf-1").click()
    first = page.locator("#solution-csrf-1")
    expect(first.locator(".follow p")).to_be_visible()
    first.get_by_label("Save question").click()
    first.get_by_text("Next question").click()
    second = page.locator("#solution-csrf-2")
    second.locator(".review").click()
    expect(page.locator(".paper h1")).to_contain_text("signed-in POST")
    page.go_back()
    expect(second).to_be_visible()
    expect(chapter).to_have_value("csrf")

    page.locator('nav a[href="#/saved"]').click()
    page.locator("#question-csrf-1").click()
    first.get_by_label("Save question").click()
    expect(page.locator(".question-row, .collection [role=status]")).to_have_count(0)

    page.locator('nav a[href="#/companies"]').click()
    page.locator('a[href="#/companies/infosys"]').click()
    page.locator("#question-lambda").click()
    expect(page.locator("#solution-lambda .answer")).to_be_visible()
    assert "#/companies/infosys?" in page.url
    page.locator("#solution-lambda button.primary").click()
    expect(page.locator("#solution-hash")).to_be_visible()

    page.locator('nav a[href="#/scenarios"]').click()
    page.get_by_label("Subject", exact=True).select_option("spring")
    page.get_by_role("button", name="Spring Security", exact=True).click()
    page.get_by_label("Question type").select_option("round")
    page.locator("#question-private-export").click()
    expect(page.locator("#solution-private-export .solution h3")).to_have_count(6)

    # An old article URL should still find an answer moved to its own lesson.
    page.goto(SITE + "#/learn/spring/container?open=boot")
    expect(page.locator("#answer-boot")).to_be_visible()
    assert "#/learn/spring/boot-start?open=boot" in page.url
    expect(page.locator(".program")).to_have_count(0)
    page.goto(SITE + "#/learn/jpa/query-count")
    page.get_by_text("Run lab", exact=True).click()
    expect(page.locator(".spring-lab > pre")).to_contain_text("void queryCount()")
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    assert page.locator(".spring-lab h3").evaluate(
        """title => title.getBoundingClientRect().top >= Math.max(
          document.querySelector("header").getBoundingClientRect().bottom,
          document.querySelector(".open-syllabus").getBoundingClientRect().bottom
        )"""
    )
    with page.expect_download() as lab:
        page.locator(".spring-lab a").click()
    with ZipFile(lab.value.path()) as archive:
        source = next(f for f in archive.namelist() if f.endswith("/PersistenceTest.java"))
        assert b"void queryCount()" in archive.read(source)
        assert archive.testzip() is None


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        errors = []
        for width in (1366, 375):
            tab = browser.new_page(viewport={"width": width, "height": 810})
            # Supply the single document in memory and reject all network traffic.
            tab.route("**/*", lambda route: route.abort())
            tab.route(SITE, lambda route: route.fulfill(path=HTML, content_type="text/html"))
            tab.context.set_offline(True)
            tab.set_default_timeout(8000)
            tab.on("pageerror", lambda error: errors.append(str(error)))
            check(tab)
            tab.close()
            assert not errors, errors
            print(f"Offline checks passed at {width}px")
        browser.close()
