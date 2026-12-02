import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SiteUpdateDialog } from "@/components/site-update-dialog";
import { currentSiteUpdate } from "@/content/site-update";

const nextUpdate = {
  ...currentSiteUpdate,
  id: "next-update",
  title: "题库又有更新",
};

describe("SiteUpdateDialog", () => {
  const showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  const close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });

  beforeEach(() => {
    window.localStorage.clear();
    showModal.mockClear();
    close.mockClear();
    // jsdom 提供 dialog 元素，但没有实现这些原生方法。
    Object.defineProperties(HTMLDialogElement.prototype, {
      showModal: { configurable: true, value: showModal },
      close: { configurable: true, value: close },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  });

  it("opens on the first visit and stays closed on the next visit", () => {
    const firstVisit = render(<SiteUpdateDialog update={currentSiteUpdate} />);
    const dialog = screen.getByRole("dialog", {
      name: currentSiteUpdate.title,
    });

    expect(dialog).toHaveAttribute("open");
    expect(screen.getByText("2026年12月2日")).toBeVisible();
    expect(screen.getByText("20 道")).toBeVisible();
    expect(screen.getByText("12 道")).toBeVisible();
    expect(screen.getByText("13 道")).toBeVisible();
    expect(screen.getByRole("link", { name: "查看题库" })).toHaveAttribute(
      "href",
      "/questions",
    );
    fireEvent.click(screen.getByRole("button", { name: "知道了" }));
    expect(dialog).not.toHaveAttribute("open");

    firstVisit.unmount();
    render(<SiteUpdateDialog update={currentSiteUpdate} />);
    expect(showModal).toHaveBeenCalledOnce();
  });

  it("shows a new version without forgetting the earlier version", () => {
    const firstVisit = render(<SiteUpdateDialog update={currentSiteUpdate} />);
    firstVisit.unmount();

    const nextVisit = render(<SiteUpdateDialog update={nextUpdate} />);
    expect(
      screen.getByRole("dialog", { name: nextUpdate.title }),
    ).toHaveAttribute("open");
    nextVisit.unmount();

    render(<SiteUpdateDialog update={currentSiteUpdate} />);
    expect(showModal).toHaveBeenCalledTimes(2);
  });

  it("waits until a background tab becomes visible", () => {
    const visibility = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");
    render(<SiteUpdateDialog update={currentSiteUpdate} />);
    expect(showModal).not.toHaveBeenCalled();

    visibility.mockReturnValue("visible");
    fireEvent(document, new Event("visibilitychange"));
    expect(showModal).toHaveBeenCalledOnce();
  });

  it("leaves the page available when storage cannot record the update", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage unavailable", "QuotaExceededError");
    });
    render(<SiteUpdateDialog update={currentSiteUpdate} />);
    expect(showModal).not.toHaveBeenCalled();
  });
});
