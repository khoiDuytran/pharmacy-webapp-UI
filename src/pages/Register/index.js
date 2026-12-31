import { useContext } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Form, Input } from "antd";

import AuthForm from "../../components/AuthForm";
import { ToastContext } from "../../contexts/ToastProvider";
import { signUp } from "../../services/signIn";
import { authPath, getReturnPath } from "../../utils/returnPath";
import { isLoggedIn } from "../../utils/session";

function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useContext(ToastContext);
  const loginPath = authPath(location);

  if (isLoggedIn()) {
    return <Navigate to={getReturnPath(location.search)} replace />;
  }

  const handleSubmit = async (values) => {
    await signUp(values);
    toast.success("Đăng ký thành công! Mời bạn đăng nhập.");
    navigate(loginPath, {
      replace: true,
      state: { username: values.username },
    });
  };

  return (
    <AuthForm
      title="Đăng ký"
      subtitle="Tạo tài khoản để đặt hàng và theo dõi đơn."
      submitText="Đăng ký"
      passwordAutoComplete="new-password"
      onSubmit={handleSubmit}
      footer={
        <>
          Đã có tài khoản? <Link to={loginPath}>Đăng nhập</Link>
        </>
      }
    >
      <Form.Item
        name="repeatPassword"
        label="Nhập lại mật khẩu"
        dependencies={["password"]}
        rules={[
          { required: true, message: "Vui lòng nhập lại mật khẩu" },
          ({ getFieldValue }) => ({
            validator: async (_, value) => {
              if (value && value !== getFieldValue("password")) {
                throw new Error("Mật khẩu nhập lại không khớp");
              }
            },
          }),
        ]}
      >
        <Input.Password size="large" autoComplete="new-password" />
      </Form.Item>
    </AuthForm>
  );
}

export default Register;
