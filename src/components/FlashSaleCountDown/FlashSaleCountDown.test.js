import { act, render } from "@testing-library/react";

import FlashSaleCountDown from ".";

const HOUR = 60 * 60 * 1000;
const START = new Date("2027-01-02T10:00:00+07:00").getTime();
const at = (ms) => new Date(START + ms).toISOString();

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(START);
});
afterEach(() => jest.useRealTimers());

const show = (flashSale) => <FlashSaleCountDown flashSale={flashSale} />;

test("đếm từng giây, đổi mốc thì tính lại ngay", () => {
  const { container, rerender } = render(
    show({ phase: "upcoming", countdownTo: at(25 * HOUR + 2000) }),
  );
  expect(container).toHaveTextContent("Bắt đầu sau:25:00:02");
  act(() => jest.advanceTimersByTime(1000));
  expect(container).toHaveTextContent("25:00:01");

  rerender(show({ phase: "running", countdownTo: at(1000 + 2 * HOUR) }));
  expect(container).toHaveTextContent("Kết thúc sau:02:00:00");
});

test("qua mốc thì dừng ở 0; không có mốc thì không hiện gì", () => {
  const { container, rerender } = render(
    show({ phase: "running", countdownTo: at(-HOUR) }),
  );
  expect(container).toHaveTextContent("00:00:00");
  rerender(show({ phase: "running", countdownTo: null }));
  expect(container).toBeEmptyDOMElement();
});
