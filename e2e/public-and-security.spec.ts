import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("SightLine Solutions public site, security & accessibility", () => {
  test("home page renders required sections without legacy netlify URL or mock items", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/SightLine Solutions/i);
    await expect(
      page.getByRole("heading", { level: 1 }),
    ).toContainText("Empowering Student Innovation");

    const html = await page.content();
    expect(html.toLowerCase()).not.toContain("netlify.app");

    // Honest empty state when no published portfolio exists yet
    await expect(
      page.getByText(/Portfolio Showcase In Progress/i),
    ).toBeVisible();

    // Direct contact platform links with exact numbers and handles
    await expect(
      page.locator('a[href="mailto:sightline.in@gmail.com"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href="tel:+918086587478"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href^="https://wa.me/919188430145"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href^="https://wa.me/919495181656"]').first(),
    ).toBeVisible();
    await expect(
      page
        .locator('a[href="https://www.instagram.com/sightline.in/"]')
        .first(),
    ).toBeVisible();
  });

  test("contact page displays all 5 clickable platform redirects accurately", async ({
    page,
  }) => {
    await page.goto("/contact");
    await expect(
      page.locator('a[href="mailto:sightline.in@gmail.com"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href="tel:+918086587478"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href^="https://wa.me/919188430145"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('a[href^="https://wa.me/919495181656"]').first(),
    ).toBeVisible();
    await expect(
      page
        .locator('a[href="https://www.instagram.com/sightline.in/"]')
        .first(),
    ).toBeVisible();
  });

  test("services page explicitly excludes Civil and Mechanical engineering", async ({
    page,
  }) => {
    await page.goto("/services");
    await expect(
      page.getByText(/do not undertake Civil or Mechanical/i),
    ).toBeVisible();
  });

  test("theme toggle switches between light and dark modes and persists across reload", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: /Change color theme/i });
    await toggle.click();
    await page.getByRole("menuitem", { name: "Dark" }).click();

    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: /Change color theme/i }).click();
    await page.getByRole("menuitem", { name: "Light" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("admin endpoints & routes deny unauthenticated access", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson).toEqual({
      status: "ok",
      dbConfigured: true,
      dbReachable: true,
    });

    const exportRes = await request.get("/api/admin/export/enquiries");
    expect(exportRes.status()).toBe(401);

    const presignRes = await request.post("/api/uploads/admin-presign", {
      data: { fileName: "test.png", mimeType: "image/png", sizeBytes: 1000 },
    });
    expect(presignRes.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    const loginHtml = await page.content();
    expect(loginHtml.toLowerCase()).not.toContain("sightline.in@gmail.com");
    await expect(page.getByLabel(/Email Address/i)).toHaveValue("");

    await expect(page.getByText(/Trust this device/i)).toBeVisible();
    await page.getByRole("link", { name: /Forgot password\?/i }).click();
    await expect(page).toHaveURL(/\/admin\/forgot-password/);
    const forgotHtml = await page.content();
    expect(forgotHtml.toLowerCase()).not.toContain("sightline.in@gmail.com");
    await expect(
      page.getByRole("heading", { name: /Forgot Admin Password/i }),
    ).toBeVisible();
  });

  test("desktop navbar buttons stay single-line without wrapping or overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const headerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(headerOverflow).toBe(false);

    const navMetrics = await page.evaluate(() => {
      const items = Array.from(
        document.querySelectorAll('header nav[aria-label="Primary navigation"] a'),
      );
      return items.map((el) => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return {
          text: el.textContent?.trim(),
          height: rect.height,
          whiteSpace: style.whiteSpace,
        };
      });
    });

    expect(navMetrics.length).toBe(8);
    for (const item of navMetrics) {
      expect(item.whiteSpace).toBe("nowrap");
      expect(item.height, `Multi-line wrap on "${item.text}"`).toBeLessThanOrEqual(36);
    }
  });

  test("responsive mobile viewport has no horizontal overflow and passes axe accessibility", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const routesToAudit = [
      "/",
      "/about",
      "/services",
      "/portfolio",
      "/request-project",
      "/submit-idea",
      "/work-with-us",
      "/contact",
      "/admin/login",
      "/admin/forgot-password",
    ];

    for (const route of routesToAudit) {
      await page.goto(route);
      await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasHorizontalOverflow, `Overflow on ${route}`).toBe(false);

      const lightResults = await new AxeBuilder({ page }).analyze();
      expect(lightResults.violations, `Light axe on ${route}`).toEqual([]);
    }

    await page.goto("/");
    await page.getByRole("button", { name: /Change color theme/i }).click();
    await page.getByRole("menuitem", { name: "Dark" }).click();

    for (const route of ["/", "/services", "/request-project", "/contact", "/admin/login", "/admin/forgot-password"]) {
      await page.goto(route);
      await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
      const darkResults = await new AxeBuilder({ page }).analyze();
      expect(darkResults.violations, `Dark axe on ${route}`).toEqual([]);
    }
  });
});
