import { useState } from "react";
import { Button, Card, Descriptions, Result, Typography } from "antd";

import ProfileForm from "./ProfileForm";
import useProfile from "./useProfile";
import Loading from "../../../components/Loading";

// "2000-01-31" → "31/01/2000"; định dạng khác thì giữ nguyên
const formatDate = (value) =>
  value.replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3/$2/$1");

const ROWS = [
  ["fullName", "Họ và tên"],
  ["email", "Email"],
  ["phoneNumber", "Số điện thoại"],
  ["gender", "Giới tính"],
  ["birthDate", "Ngày sinh", formatDate],
];

function Account() {
  const { profile, isError, refetch, save } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

  const renderContent = () => {
    if (isError) {
      return (
        <Result
          status="warning"
          title="Không tải được thông tin cá nhân"
          extra={<Button onClick={() => refetch()}>Thử lại</Button>}
        />
      );
    }
    if (!profile) return <Loading />;
    if (isEditing) {
      return (
        <ProfileForm
          profile={profile}
          onSave={save}
          onClose={() => setIsEditing(false)}
        />
      );
    }
    return (
      <Descriptions
        column={1}
        styles={{ label: { width: 120 } }}
        items={ROWS.map(([key, label, format = String]) => ({
          key,
          label,
          children: profile[key] ? (
            format(profile[key])
          ) : (
            <Typography.Text type="secondary">Chưa có</Typography.Text>
          ),
        }))}
      />
    );
  };

  return (
    <Card
      title="Thông tin cá nhân"
      extra={
        profile &&
        !isEditing && (
          <Button type="primary" onClick={() => setIsEditing(true)}>
            Chỉnh sửa
          </Button>
        )
      }
    >
      {renderContent()}
    </Card>
  );
}

export default Account;
