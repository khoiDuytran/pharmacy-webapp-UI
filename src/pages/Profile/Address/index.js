import { useContext, useState } from "react";
import classNames from "classnames/bind";
import { Button, Card, Empty, Popconfirm, Result, Tag } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";

import styles from "./Address.module.scss";
import AddressFormModal from "../../../components/AddressFormModal";
import Loading from "../../../components/Loading";
import { ToastContext } from "../../../contexts/ToastProvider";
import useAddresses from "../../../hooks/useAddresses";

const cx = classNames.bind(styles);

function Address() {
  const { toast } = useContext(ToastContext);
  const book = useAddresses();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openForm = (address) => {
    setEditing(address);
    setIsFormOpen(true);
  };

  const handleRemove = async (id) => {
    try {
      await book.remove(id);
      toast.success("Đã xóa địa chỉ");
    } catch {
      toast.error("Không xóa được địa chỉ, vui lòng thử lại.");
    }
  };

  const renderList = () => {
    if (book.isLoading) return <Loading />;
    if (book.isError) {
      return (
        <Result
          status="warning"
          title="Không tải được sổ địa chỉ"
          extra={<Button onClick={() => book.refetch()}>Thử lại</Button>}
        />
      );
    }
    if (book.addresses.length === 0) {
      return <Empty description="Chưa có địa chỉ nào" />;
    }
    return book.addresses.map((address) => (
      <div key={address.id} className={cx("item")}>
        <div className={cx("info")}>
          <div className={cx("name")}>
            <strong>{address.recipientName}</strong>
            <span>{address.numPhone}</span>
            {address.isDefault && <Tag color="success">Mặc định</Tag>}
          </div>
          <div className={cx("line")}>
            {address.addressLine}, {address.district}, {address.city}
          </div>
        </div>
        <div className={cx("actions")}>
          {!address.isDefault && (
            <Button size="small" onClick={() => book.setDefault(address.id)}>
              Đặt mặc định
            </Button>
          )}
          <Button
            type="text"
            aria-label={`Sửa địa chỉ của ${address.recipientName}`}
            icon={<FontAwesomeIcon icon={faEdit} />}
            onClick={() => openForm(address)}
          />
          <Popconfirm
            title="Xóa địa chỉ này?"
            okText="Xóa"
            cancelText="Giữ lại"
            onConfirm={() => handleRemove(address.id)}
          >
            <Button
              type="text"
              danger
              aria-label={`Xóa địa chỉ của ${address.recipientName}`}
              icon={<FontAwesomeIcon icon={faTrash} />}
            />
          </Popconfirm>
        </div>
      </div>
    ));
  };

  return (
    <Card
      className={cx("wrapper")}
      title="Sổ địa chỉ"
      extra={
        <Button
          type="primary"
          icon={<FontAwesomeIcon icon={faPlus} />}
          onClick={() => openForm(null)}
        >
          Thêm địa chỉ
        </Button>
      }
    >
      {renderList()}
      <AddressFormModal
        open={isFormOpen}
        address={editing}
        onSave={(values) => book.save(values, editing?.id)}
        onClose={() => setIsFormOpen(false)}
      />
    </Card>
  );
}

export default Address;
