import { get } from "../utils/HttpRequests";

/** Flash sale đang hiển thị: { phase, productIds, countdownTo, changesAt } hoặc null. */
export const getFlashSale = async () => {
  try {
    const res = await get("/discount-event/flash-sale");
    return res.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
