import { useContext } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthForm from "../../components/AuthForm";
import { ToastContext } from "../../contexts/ToastProvider";
import { signIn } from "../../services/signIn";
import { authPath, getReturnPath } from "../../utils/returnPath";
import { isLoggedIn } from "../../utils/session";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useContext(ToastContext);
  const returnPath = getReturnPath(location.search);

  if (isLoggedIn()) return <Navigate to={returnPath} replace />;

  const handleSubmit = async (values) => {
    await signIn(values);
    toast.success("Đăng nhập thành công!");
    navigate(returnPath, { replace: true });
  };

  return (
    <AuthForm
      title="Đăng nhập"
      subtitle="Nhập tên đăng nhập và mật khẩu của bạn."
      submitText="Đăng nhập"
      initialUsername={location.state?.username}
      passwordAutoComplete="current-password"
      onSubmit={handleSubmit}
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link to={authPath(location, "/register")}>Đăng ký ngay</Link>
        </>
      }
    />
  );
}

export default Login;
