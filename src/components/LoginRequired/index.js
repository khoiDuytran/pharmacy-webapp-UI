import { Link } from "react-router-dom";
import { Button, Result } from "antd";

function LoginRequired() {
  return (
    <Result
      status="info"
      title="Đăng nhập để xem tài khoản"
      extra={
        <Link to="/login">
          <Button type="primary">Đăng nhập</Button>
        </Link>
      }
    />
  );
}

export default LoginRequired;
