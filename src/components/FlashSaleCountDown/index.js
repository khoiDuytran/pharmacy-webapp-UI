import CountDown from "../CountDown";

/** Đếm tới lúc flash sale bắt đầu hoặc kết thúc; không có mốc thì không hiện. */
function FlashSaleCountDown({ flashSale, small, className, labelClassName }) {
  const { phase, countdownTo } = flashSale;
  if (!countdownTo) return null;

  return (
    <div className={className}>
      <span className={labelClassName}>
        {phase === "upcoming" ? "Bắt đầu sau:" : "Kết thúc sau:"}
      </span>
      <CountDown small={small} endDate={countdownTo} />
    </div>
  );
}

export default FlashSaleCountDown;
