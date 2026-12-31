// Màu và font lấy theo GlobalStyle.scss để antd khớp với phần còn lại của web.
const antdTheme = {
  token: {
    colorPrimary: "#03524e",
    colorSuccess: "#39b54a",
    colorError: "#e53935",
    colorText: "#161823",
    colorLink: "#03524e",
    colorInfo: "#03524e",
    fontFamily: '"IBM Plex Sans", sans-serif',
    borderRadius: 8,
    // antd suy ra màu nền nhạt từ colorPrimary; xanh quá đậm nên bị xám, phải chỉ định
    colorPrimaryBg: "#e8f4f1",
    colorPrimaryBgHover: "#d9ece7",
    controlItemBgActive: "#e8f4f1",
    controlItemBgActiveHover: "#d9ece7",
  },
};

export default antdTheme;
