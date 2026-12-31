import classNames from "classnames/bind";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBoxArchive,
  faCapsules,
  faHeartPulse,
  faHouseMedicalCircleCheck,
  faTags,
} from "@fortawesome/free-solid-svg-icons";

import styles from "./TagsContent.module.scss";
import { useTags } from "../../../hooks/useCatalog";

const cx = classNames.bind(styles);

const openChatbot = () => window.dispatchEvent(new Event("open-chatbot"));

// type từ API → icon và nơi dẫn tới; type lạ thì bỏ qua
const TAG_CONFIG = {
  openProductList: { icon: faCapsules, to: "/products" },
  openChatbot: { icon: faHeartPulse, onClick: openChatbot },
  openMyOrders: { icon: faBoxArchive, to: "/profile/don-hang" },
  openSuperDeal: { icon: faTags, to: "/super-hot-deal" },
  openLocation: { icon: faHouseMedicalCircleCheck, to: "/location" },
};

function TagsContent() {
  const tags = useTags().filter((tag) => TAG_CONFIG[tag.type]);

  return (
    <div className={cx("wrapper")}>
      {tags.map((tag) => {
        const { icon, to, onClick } = TAG_CONFIG[tag.type];
        const content = (
          <>
            <FontAwesomeIcon icon={icon} className={cx("icon")} />
            <span className={cx("title")}>{tag.name}</span>
          </>
        );
        return to ? (
          <Link key={tag.id} to={to} className={cx("tag")}>
            {content}
          </Link>
        ) : (
          <button
            key={tag.id}
            type="button"
            className={cx("tag")}
            onClick={onClick}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

export default TagsContent;
