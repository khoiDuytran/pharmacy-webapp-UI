import { useContext, useState } from "react";
import { Button, Form, Input, Radio, Space } from "antd";

import { ToastContext } from "../../../contexts/ToastProvider";
import { NAME_RULE, PHONE_RULE } from "../../../utils/formRules";

const GENDERS = ["Nam", "Nữ"];

const pad = (number) => String(number).padStart(2, "0");

// Theo giờ máy khách; toISOString lệch một ngày vào sáng sớm ở Việt Nam
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const trimAll = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, (value || "").trim()]),
  );

/** onSave(values) trả về promise; form tự báo kết quả và đóng khi thành công. */
function ProfileForm({ profile, onSave, onClose }) {
  const { toast } = useContext(ToastContext);
  const [isSaving, setIsSaving] = useState(false);
  const maxBirthDate = today();

  const handleFinish = async (values) => {
    setIsSaving(true);
    try {
      await onSave(trimAll(values));
      toast.success("Đã cập nhật thông tin");
      onClose();
    } catch (error) {
      console.error("Cập nhật hồ sơ thất bại", error);
      toast.error(
        error.response?.data?.message ||
          "Không lưu được thông tin, vui lòng thử lại.",
      );
      setIsSaving(false);
    }
  };

  return (
    <Form
      layout="vertical"
      initialValues={profile}
      onFinish={handleFinish}
      noValidate // tắt báo lỗi của trình duyệt, đã có báo lỗi của antd
      disabled={isSaving}
      style={{ maxWidth: 480 }}
    >
      <Form.Item name="fullName" label="Họ và tên" rules={[NAME_RULE]}>
        <Input autoComplete="name" />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[{ type: "email", message: "Email không hợp lệ" }]}
      >
        <Input type="email" autoComplete="email" />
      </Form.Item>
      <Form.Item name="phoneNumber" label="Số điện thoại" rules={[PHONE_RULE]}>
        <Input type="tel" inputMode="numeric" autoComplete="tel" />
      </Form.Item>
      <Form.Item name="gender" label="Giới tính">
        <Radio.Group options={GENDERS} />
      </Form.Item>
      <Form.Item
        name="birthDate"
        label="Ngày sinh"
        rules={[
          {
            validator: async (_, value) => {
              // yyyy-mm-dd nên so sánh chuỗi là đủ
              if (/^\d{4}-/.test(value) && value > maxBirthDate) {
                throw new Error("Ngày sinh không được ở tương lai");
              }
            },
          },
        ]}
      >
        <Input type="date" max={maxBirthDate} autoComplete="bday" />
      </Form.Item>
      <Space>
        <Button type="primary" htmlType="submit" loading={isSaving}>
          Lưu thông tin
        </Button>
        <Button onClick={onClose}>Hủy</Button>
      </Space>
    </Form>
  );
}

export default ProfileForm;
