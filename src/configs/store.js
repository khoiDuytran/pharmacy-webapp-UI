/** Thông tin liên hệ của nhà thuốc, dùng chung cho mọi nơi hiển thị. */
const store = {
  name: "PharHealth",
  address: "75 P. Chính Kinh, Thanh Xuân, Hà Nội",
  phone: "1900 1572",
  email: "pharhealth@gmail.com",
};

export const phoneLink = `tel:${store.phone.replace(/\s/g, "")}`;
export const emailLink = `mailto:${store.email}`;

// Ghim theo địa chỉ, để đổi địa chỉ ở trên thì bản đồ đổi theo
const place = encodeURIComponent(store.address);
export const mapEmbedLink = `https://www.google.com/maps?q=${place}&hl=vi&z=17&output=embed`;
export const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${place}`;

export default store;
