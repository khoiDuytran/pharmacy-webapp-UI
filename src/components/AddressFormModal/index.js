import { useContext, useState } from "react";
import { AutoComplete, Checkbox, Form, Input, Modal } from "antd";

import { ToastContext } from "../../contexts/ToastProvider";

const toOptions = (names) => names.map((value) => ({ value }));

// Chỉ là gợi ý, khách ở nơi khác vẫn tự gõ được
const CITIES = toOptions([
  "Hà Nội",
  "TP. Hồ Chí Minh",
  "Hải Phòng",
  "Đà Nẵng",
  "Cần Thơ",
  "Hà Giang",
  "Ninh Bình",
  "Thái Bình",
  "Nam Định",
  "Vĩnh Phúc",
]);
const HANOI_DISTRICTS = toOptions([
  "Quận Hai Bà Trưng",
  "Quận Ba Đình",
  "Quận Hoàn Kiếm",
  "Quận Cầu Giấy",
  "Quận Thanh Xuân",
  "Quận Đống Đa",
  "Quận Nam Từ Liêm",
  "Quận Bắc Từ Liêm",
  "Quận Hà Đông",
  "Quận Hoàng Mai",
]);

const matches = (input, option) =>
  option.value.toLowerCase().includes(input.toLowerCase());

const required = (message) => ({ required: true, whitespace: true, message });

/**
 * Form thêm/sửa địa chỉ. `address` rỗng là thêm mới.
 * onSave(values) trả về promise; form tự báo kết quả và đóng khi thành công.
 */
function AddressFormModal({ open, address, onSave, onClose }) {
  const { toast } = useContext(ToastContext);
  const [form] = Form.useForm();
  const city = Form.useWatch("city", form);
  const [isSaving, setIsSaving] = useState(false);

  const handleFinish = async (values) => {
    setIsSaving(true);
    try {
      await onSave(values);
      toast.success(address ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ mới");
      onClose();
    } catch {
      toast.error("Không lưu được địa chỉ, vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={address ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}
      okText="Lưu địa chỉ"
      cancelText="Hủy"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={address || undefined}
        onFinish={handleFinish}
      >
        <Form.Item
          name="recipientName"
          label="Tên người nhận"
          rules={[
            required("Vui lòng nhập tên người nhận"),
            {
              pattern: /^[a-zA-ZÀ-ỹ\s]*$/,
              message: "Tên chỉ gồm chữ cái và khoảng trắng",
            },
          ]}
        >
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="numPhone"
          label="Số điện thoại"
          rules={[
            required("Vui lòng nhập số điện thoại"),
            { pattern: /^\d{10}$/, message: "Số điện thoại gồm 10 chữ số" },
          ]}
        >
          <Input type="tel" inputMode="numeric" autoComplete="tel" />
        </Form.Item>
        <Form.Item
          name="city"
          label="Tỉnh/Thành phố"
          rules={[required("Vui lòng nhập tỉnh/thành phố")]}
        >
          <AutoComplete options={CITIES} showSearch={{ filterOption: matches }} />
        </Form.Item>
        <Form.Item
          name="district"
          label="Quận/Huyện"
          rules={[required("Vui lòng nhập quận/huyện")]}
        >
          <AutoComplete
            options={city === "Hà Nội" ? HANOI_DISTRICTS : []}
            showSearch={{ filterOption: matches }}
          />
        </Form.Item>
        <Form.Item
          name="addressLine"
          label="Địa chỉ cụ thể"
          rules={[required("Vui lòng nhập số nhà, tên đường")]}
        >
          <Input placeholder="Số nhà, tên đường, phường/xã" />
        </Form.Item>
        <Form.Item name="isDefault" valuePropName="checked" noStyle>
          <Checkbox>Đặt làm địa chỉ mặc định</Checkbox>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default AddressFormModal;
