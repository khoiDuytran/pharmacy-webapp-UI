import { Link } from "react-router-dom";
import classNames from "classnames/bind";
import { Breadcrumb, Button, Card, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDiamondTurnRight,
  faEnvelope,
  faLocationDot,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";

import styles from "./Location.module.scss";
import store, {
  directionsLink,
  emailLink,
  mapEmbedLink,
  phoneLink,
} from "../../configs/store";

const cx = classNames.bind(styles);

const CONTACTS = [
  {
    icon: faLocationDot,
    label: "Địa chỉ",
    content: (
      <Typography.Text copyable={{ tooltips: ["Sao chép", "Đã sao chép"] }}>
        {store.address}
      </Typography.Text>
    ),
  },
  {
    icon: faPhone,
    label: "Điện thoại",
    content: <a href={phoneLink}>{store.phone}</a>,
  },
  {
    icon: faEnvelope,
    label: "Email",
    content: <a href={emailLink}>{store.email}</a>,
  },
];

function Location() {
  return (
    <div className={cx("wrapper")}>
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: "Hệ thống nhà thuốc" },
        ]}
      />
      <h1 className={cx("title")}>Hệ thống nhà thuốc {store.name}</h1>
      <Card>
        <div className={cx("store")}>
          <div>
            <h2 className={cx("name")}>Nhà thuốc {store.name}</h2>
            <dl className={cx("contacts")}>
              {CONTACTS.map(({ icon, label, content }) => (
                <div key={label} className={cx("contact")}>
                  <span className={cx("icon")}>
                    <FontAwesomeIcon icon={icon} />
                  </span>
                  <div>
                    <dt className={cx("label")}>{label}</dt>
                    <dd className={cx("content")}>{content}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <Button
              type="primary"
              size="large"
              block
              href={directionsLink}
              target="_blank"
              rel="noopener noreferrer"
              icon={<FontAwesomeIcon icon={faDiamondTurnRight} />}
            >
              Chỉ đường
            </Button>
          </div>
          <iframe
            className={cx("map")}
            src={mapEmbedLink}
            title={`Bản đồ tới nhà thuốc ${store.name}`}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Card>
    </div>
  );
}

export default Location;
