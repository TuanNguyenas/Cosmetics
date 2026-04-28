import React, { useEffect, useState } from "react";
import HeaderDes from "../../components/Header/HeaderDes.jsx";
import AccountSidebar from "../../components/Profile/AccountSidebar.jsx";
import { getInformation, updateInformation } from "../../api/authService";
import { useToast } from "../../context/ToastContext.tsx";

const ProfileDetail = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    fName: "",
    lName: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setError("Vui lòng đăng nhập để xem thông tin");
      setLoading(false);
      return;
    }

    // Fetch user information
    getInformation(userId)
      .then((data) => {
        setUser(data);
        setForm({
          fName: data.fName || data.fname || data.firstName || "",
          lName: data.lName || data.lname || data.lastName || "",
          phone: data.phone || "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading user info:", err);
        setError("Không thể tải thông tin người dùng");
        setLoading(false);
      });
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveMessage("");
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setSaveMessage("Vui lòng đăng nhập lại");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        fName: form.fName.trim() || null,
        lName: form.lName.trim() || null,
        phone: form.phone.trim() || null,
      };
      const updated = await updateInformation(userId, payload);
      setUser(updated);
      setSaveMessage("Cập nhật thông tin thành công");
      showToast("Cập nhật thông tin thành công", "success");
    } catch (err) {
      console.error("Error updating user info:", err);
      setSaveMessage("Cập nhật thông tin thất bại");
      showToast("Cập nhật thông tin thất bại", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf6f5]">
        <HeaderDes />
        <main className="max-w-screen-xl mx-auto px-8 py-8">
          <div className="grid grid-cols-12 gap-6">
            <aside className="col-span-3">
              <AccountSidebar />
            </aside>
            <section className="col-span-9">
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#faf6f5]">
        <HeaderDes />
        <main className="max-w-screen-xl mx-auto px-8 py-8">
          <div className="grid grid-cols-12 gap-6">
            <aside className="col-span-3">
              <AccountSidebar />
            </aside>
            <section className="col-span-9">
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="text-center text-red-500 text-lg">{error}</div>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#faf6f5]">
        <HeaderDes />
        <main className="max-w-screen-xl mx-auto px-8 py-8">
          <div className="grid grid-cols-12 gap-6">
            <aside className="col-span-3">
              <AccountSidebar />
            </aside>
            <section className="col-span-9">
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="text-center text-gray-500">
                  Không có thông tin người dùng
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  const fullName =
    [
      user.fName || user.fname || user.firstName,
      user.lName || user.lname || user.lastName,
    ]
      .filter(Boolean)
      .join(" ");

  return (
    <div className="min-h-screen bg-[#faf6f5]">
      <HeaderDes />
      <main className="max-w-screen-xl mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          <aside className="col-span-3">
            <AccountSidebar />
          </aside>
          <section className="col-span-9">
            <div className="bg-white rounded-lg shadow-md p-8">
              {/* Header */}
              <div className="mb-8 pb-6 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  Thông tin cá nhân
                </h1>
                <p className="text-gray-500">
                  Xem và quản lý thông tin tài khoản của bạn
                </p>
              </div>

              {/* Avatar and Basic Info */}
              <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-200">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white text-3xl font-bold">
                  {(fullName || user.username || user.email || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-1">
                    {fullName || user.username || "Người dùng"}
                  </h2>
                  <p className="text-gray-500">{user.email || "N/A"}</p>
                  {user.role && (
                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === "ADMIN"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {user.role}
                    </span>
                  )}
                </div>
              </div>

              {/* User Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Thông tin cơ bản
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Tên đăng nhập
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                        {user.username || "N/A"}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Họ tên
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                        {fullName || "Chưa cập nhật"}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Email
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                        {user.email || "N/A"}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Số điện thoại
                      </label>
                      {isEditing ? (
                        <input
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-400"
                          placeholder="Nhập số điện thoại"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          {user.phone || "N/A"}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Vai trò
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                        {user.role || "USER"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info (toggle edit mode) */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Thông tin bổ sung
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Họ
                      </label>
                      {isEditing ? (
                        <input
                          name="fName"
                          value={form.fName}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-400"
                          placeholder="Nhập họ"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          {user.fName || user.fname || "Chưa cập nhật"}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Tên
                      </label>
                      {isEditing ? (
                        <input
                          name="lName"
                          value={form.lName}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-400"
                          placeholder="Nhập tên"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          {user.lName || user.lname || "Chưa cập nhật"}
                        </div>
                      )}
                    </div>
                    {user.address && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                          Địa chỉ
                        </label>
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          {user.address}
                        </div>
                      </div>
                    )}
                    {user.bday && (
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                          Ngày sinh
                        </label>
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          {formatDate(user.bday)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {saveMessage && <span>{saveMessage}</span>}
                  </div>
                  {isEditing ? (
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          // reset form về dữ liệu hiện tại và thoát edit
                          setForm({
                            fName: user.fName || user.fname || "",
                            lName: user.lName || user.lname || "",
                            phone: user.phone || "",
                          });
                          setIsEditing(false);
                        }}
                        className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-5 py-2 rounded-lg bg-pink-500 text-white font-medium hover:bg-pink-600 disabled:opacity-60"
                      >
                        {saving ? "Đang lưu..." : "Lưu thay đổi"}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-5 py-2 rounded-lg border border-pink-400 text-pink-600 font-medium hover:bg-pink-50"
                    >
                      Cập nhật thông tin
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default ProfileDetail;

