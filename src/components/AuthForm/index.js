import { useState } from "react";
import classNames from "classnames/bind";
import { Alert, Button, Card, Checkbox, Form, Input, Typography } from "antd";

import styles from "./AuthForm.module.scss";

const cx = classNames.bind(styles);

/**
 * Khung chung của trang đăng nhập và đăng ký.
 * onSubmit({ username, password }) ném lỗi thì message hiện ngay trong form.
 */
function AuthForm({
  title,
  subtitle,
  submitText,
  initialUsername,
  passwordAutoComplete,
  children,
  footer,
  onSubmit,
}) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFinish = async ({ username, password }) => {
    setError("");
    setIsSubmitting(true);
    try {
      await onSubmit({ username, password });
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cx("wrapper")}>
      <Card className={cx("card")}>
        <Typography.Title level={1} style={{ fontSize: 24, marginBottom: 4 }}>
          {title}
        </Typography.Title>
        <Typography.Paragraph type="secondary">{subtitle}</Typography.Paragraph>

        <Form
          layout="vertical"
          requiredMark={false}
          initialValues={{ username: initialUsername }}
          disabled={isSubmitting}
          onFinish={handleFinish}
        >
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            normalize={(value) => value.trim()}
            rules={[
              { required: true, message: "Vui lòng nhập tên đăng nhập" },
              {
                pattern: /^\w*$/,
                message: "Chỉ dùng chữ không dấu, số và dấu gạch dưới",
              },
            ]}
          >
            <Input
              size="large"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Vui lòng nhập mật khẩu",
              },
            ]}
          >
            <Input.Password size="large" autoComplete={passwordAutoComplete} />
          </Form.Item>
          {children}
          <Form.Item
            name="agreed"
            valuePropName="checked"
            rules={[
              {
                validator: async (_, agreed) => {
                  if (!agreed) {
                    throw new Error("Vui lòng đồng ý với điều khoản sử dụng");
                  }
                },
              },
            ]}
          >
            <Checkbox>
              Tôi đồng ý với các điều khoản và chính sách của chúng tôi, và nhận
              thông tin quảng cáo, chăm sóc khách hàng.
            </Checkbox>
          </Form.Item>

          {error && (
            <Alert
              type="error"
              showIcon
              title={error}
              style={{ marginBottom: 16 }}
            />
          )}
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isSubmitting}
          >
            {submitText}
          </Button>
        </Form>

        <div className={cx("footer")}>{footer}</div>
      </Card>
      <img
        alt=""
        className={cx("mascot")}
        src="https://cdnv2.tgdd.vn/webmwg/production-fe/ankhang/public/static/images/bg_footer.png"
      />
    </div>
  );
}

export default AuthForm;
