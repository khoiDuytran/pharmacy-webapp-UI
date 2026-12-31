import { lazy } from "react";
import { Link, Outlet } from "react-router-dom";
import Sidebar from "../../layouts/components/Sidebar";
import { isLoggedIn } from "../../utils/session";
import styles from "./Profile.module.scss";
import classNames from "classnames/bind";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleRight } from "@fortawesome/free-solid-svg-icons";

const LoginRequired = lazy(() => import("../../components/LoginRequired"));

const cx = classNames.bind(styles);

function Profile() {
  return (
    <div className={cx("wrapper")}>
      <div className={cx("header")}>
        <Link to={"/"}>TRANG CHỦ</Link>

        <FontAwesomeIcon icon={faAngleRight} />
        {"TÀI KHOẢN"}
      </div>
      <div className={cx("container")}>
        {isLoggedIn() && <Sidebar />}
        <div className={cx("content")}>
          {isLoggedIn() ? <Outlet /> : <LoginRequired />}
        </div>
      </div>
    </div>
  );
}

export default Profile;
