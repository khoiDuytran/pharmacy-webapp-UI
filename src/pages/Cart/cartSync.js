/**
 * Giữ số lượng khách muốn và đồng bộ dần lên server.
 * Bấm +/- liên tục chỉ gửi một request cho phần chênh lệch cuối cùng, và
 * mỗi sản phẩm chỉ có một request chạy tại một thời điểm.
 */
const createCartSync = ({ increase, decrease, onError, delay = 400 }) => {
  let confirmed = {}; // số lượng server đã xác nhận
  let desired = {}; // số lượng đang hiển thị
  const timers = {};
  const running = {};

  const isPending = (id) => id in timers || id in running;

  const cancelTimer = (id) => {
    clearTimeout(timers[id]);
    delete timers[id];
  };

  const run = async (id) => {
    while (id in confirmed && desired[id] !== confirmed[id]) {
      const target = desired[id];
      const diff = target - confirmed[id];
      try {
        const res = await (diff > 0 ? increase(id, diff) : decrease(id, -diff));
        if (!res?.success) throw new Error(res?.message || "Không cập nhật được");
        if (id in confirmed) confirmed[id] = target;
      } catch (error) {
        if (id in confirmed) desired[id] = confirmed[id];
        cancelTimer(id);
        onError(error);
        return false;
      }
    }
    return true;
  };

  const push = (id) => {
    cancelTimer(id);
    if (!running[id]) {
      running[id] = run(id).finally(() => delete running[id]);
    }
    return running[id];
  };

  return {
    /** Nhận giỏ mới từ server; giữ lại thay đổi của khách chưa gửi xong. */
    load(quantities) {
      const previous = desired;
      desired = { ...quantities };
      Object.keys(quantities).forEach((id) => {
        if (isPending(id) && id in previous) desired[id] = previous[id];
      });
      const inFlight = confirmed;
      confirmed = { ...quantities };
      Object.keys(running).forEach((id) => {
        if (id in confirmed && id in inFlight) confirmed[id] = inFlight[id];
      });
      return { ...desired };
    },
    set(id, quantity) {
      desired[id] = quantity;
      clearTimeout(timers[id]);
      timers[id] = setTimeout(() => push(id), delay);
      return { ...desired };
    },
    /** Sản phẩm bị xoá khỏi giỏ: bỏ thay đổi đang chờ, đợi request đang chạy. */
    async forget(id) {
      cancelTimer(id);
      delete confirmed[id];
      delete desired[id];
      await running[id];
    },
    /** Gửi ngay mọi thay đổi; true nếu tất cả thành công. */
    async flush() {
      const ids = new Set([...Object.keys(timers), ...Object.keys(running)]);
      const results = await Promise.all([...ids].map(push));
      return results.every(Boolean);
    },
  };
};

export default createCartSync;
