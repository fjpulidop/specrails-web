import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageStart } from "@/components/PageStart";

function One() {
  return (
    <>
      <Link to="/two">to the page</Link>
      <Link to="/two#part">to its part</Link>
      <Link to="/#section">to the landing</Link>
    </>
  );
}
function Two() {
  const navigate = useNavigate();
  return (
    <>
      <h2 id="part">Part</h2>
      <Link to="/two?ep=3">same page</Link>
      <button onClick={() => navigate(-1)}>back</button>
    </>
  );
}

const toTop = vi.fn();
const toPart = vi.fn();
beforeEach(() => {
  toTop.mockClear();
  toPart.mockClear();
  vi.spyOn(window, "scrollTo").mockImplementation(toTop);
  vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (this: Element) {
    toPart(this.id);
  });
});
afterEach(() => vi.restoreAllMocks());

const open = (address: string) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/" element={<p id="section">Landing</p>} />
        <Route path="/one" element={<One />} />
        <Route path="/two" element={<Two />} />
      </Routes>
      <PageStart />
    </MemoryRouter>,
  );
const press = (name: string) => fireEvent.click(screen.getByText(name));

describe("PageStart", () => {
  it("opens the next page at its top, and leaves the way back to the browser", () => {
    open("/one");
    expect(toTop).not.toHaveBeenCalled();
    press("to the page");
    expect(toTop).toHaveBeenCalledTimes(1);
    press("back");
    expect(screen.getByText("to the page")).toBeInTheDocument();
    expect(toTop).toHaveBeenCalledTimes(1);
  });

  it("opens it at the part the address names, from a link and from outside", () => {
    const { unmount } = open("/one");
    press("to its part");
    expect(toPart.mock.calls).toEqual([["part"]]);
    unmount();
    open("/two#part");
    expect(toPart.mock.calls).toEqual([["part"], ["part"]]);
    expect(toTop).not.toHaveBeenCalled();
  });

  it("does not move a page that only changes what it shows, nor the landing on its way to a section", () => {
    open("/one");
    press("to the page");
    press("same page");
    press("back");
    press("back");
    press("to the landing");
    expect(screen.getByText("Landing")).toBeInTheDocument();
    expect(toTop).toHaveBeenCalledTimes(1);
    expect(toPart).not.toHaveBeenCalled();
  });
});
