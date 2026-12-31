import { Link, useLocation } from "react-router-dom";
import { Button, Result } from "antd";

import { authPath } from "../../utils/returnPath";

function LoginRequired({ title = "Đăng nhập để xem tài khoản", className }) {
  const location = useLocation();
  return (
    <Result
      className={className}
      status="info"
      title={title}
      extra={
        <Link to={authPath(location)}>
          <Button type="primary">Đăng nhập</Button>
        </Link>
      }
    />
  );
}

export default LoginRequired;
