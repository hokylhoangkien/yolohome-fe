import React, { useEffect, useState } from "react";
import {
  Shield,
  Users,
  Home,
  Plus,
  Trash2,
  RefreshCw,
  LogOut,
  UserCircle2,
  Mail,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import adminApi from "../api/adminApi";
import { useAuth } from "../context/AuthContext";

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

  const [selectedUserId, setSelectedUserId] = useState("");

  const [newHome, setNewHome] = useState({
    name: "",
    address: "",
  });

  // POPUP
  const [popup, setPopup] = useState({
    open: false,
    type: "success",
    title: "",
    message: "",
    onConfirm: null,
    confirmText: "OK",
    cancelText: "Hủy",
  });

  /*
  ======================================================
  SHOW POPUP
  ======================================================
  */
  const showPopup = ({
    type = "success",
    title = "",
    message = "",
    onConfirm = null,
    confirmText = "OK",
    cancelText = "Hủy",
  }) => {
    setPopup({
      open: true,
      type,
      title,
      message,
      onConfirm,
      confirmText,
      cancelText,
    });
  };

  const closePopup = () => {
    setPopup((prev) => ({
      ...prev,
      open: false,
    }));
  };

  /*
  ======================================================
  FETCH ADMIN DATA
  ======================================================
  */
  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      const res = await adminApi.getAllUsers();

      console.log("ADMIN USERS:", res);

      const usersArray = Array.isArray(res) ? res : res.data || res.users || [];

      setUsers(usersArray);

      const normalUsers = usersArray.filter(
        (u) => (u.role || "").toLowerCase() !== "admin",
      );

      if (normalUsers.length > 0) {
        setSelectedUserId(normalUsers[0]._id || normalUsers[0].id);
      }
    } catch (err) {
      console.error("Lỗi tải admin data:", err);

      showPopup({
        type: "error",
        title: "Lỗi",
        message: "Không thể tải dữ liệu admin!",
      });
    } finally {
      setLoading(false);
    }
  };

  /*
  ======================================================
  CREATE HOME
  ======================================================
  */
  const handleCreateHome = async () => {
    if (!selectedUserId || !newHome.name.trim()) {
      showPopup({
        type: "warning",
        title: "Thiếu thông tin",
        message: "Vui lòng chọn user và nhập tên nhà!",
      });

      return;
    }

    try {
      await adminApi.createHomeForUser(selectedUserId, {
        name: newHome.name,
        address: newHome.address || "Chưa cập nhật",
      });

      setNewHome({
        name: "",
        address: "",
      });

      fetchAdminData();

      showPopup({
        type: "success",
        title: "Thành công",
        message: "Tạo nhà thành công!",
      });
    } catch (err) {
      console.error("Lỗi tạo nhà:", err);

      showPopup({
        type: "error",
        title: "Tạo nhà thất bại",
        message:
          err.response?.data?.message || "Không thể tạo nhà cho user này!",
      });
    }
  };

  /*
  ======================================================
  DELETE HOME
  ======================================================
  */
  const handleDeleteHome = async (homeId) => {
    showPopup({
      type: "confirm",
      title: "Xóa căn nhà",
      message: "Bạn có chắc muốn xóa căn nhà này không?",
      confirmText: "Xóa",
      cancelText: "Hủy",
      onConfirm: async () => {
        try {
          await adminApi.deleteHome(homeId);

          fetchAdminData();

          showPopup({
            type: "success",
            title: "Đã xóa",
            message: "Xóa nhà thành công!",
          });
        } catch (err) {
          console.error("Lỗi xóa nhà:", err);

          showPopup({
            type: "error",
            title: "Lỗi",
            message: "Xóa nhà thất bại!",
          });
        }
      },
    });
  };

  /*
  ======================================================
  LOGOUT
  ======================================================
  */
  const handleLogout = () => {
    showPopup({
      type: "confirm",
      title: "Đăng xuất",
      message: "Bạn có chắc muốn đăng xuất?",
      confirmText: "Đăng xuất",
      cancelText: "Ở lại",
      onConfirm: () => {
        logout();
        navigate("/login");
      },
    });
  };

  /*
  ======================================================
  FILTER NORMAL USERS
  ======================================================
  */
  const normalUsers = users.filter(
    (u) => (u.role || "").toLowerCase() !== "admin",
  );

  /*
  ======================================================
  TOTAL UNIQUE HOMES
  ======================================================
  */
  const totalHomes = [
    ...new Set(
      normalUsers
        .flatMap((u) =>
          (u.homes || u.homeIds || []).map((home) => home._id || home.id),
        )
        .filter(Boolean),
    ),
  ].length;

  /*
  ======================================================
  LOADING
  ======================================================
  */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-white">
          <RefreshCw className="animate-spin text-cyan-400" size={42} />

          <p className="text-xl font-semibold tracking-wide">
            Loading Admin Panel...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-slate-950 text-white flex">
        {/* SIDEBAR */}
        <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col p-6">
          <div className="space-y-8">
            {/* LOGO */}
            <div>
              <div className="flex items-center gap-3">
                <Shield className="text-cyan-400" size={30} />

                <div>
                  <h1 className="text-2xl font-black tracking-tight">
                    YOLO ADMIN
                  </h1>

                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mt-1">
                    System Control
                  </p>
                </div>
              </div>
            </div>

            {/* ADMIN INFO */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5">
              <div className="flex items-center gap-4">
                <UserCircle2 size={50} className="text-cyan-400" />

                <div>
                  <h3 className="font-bold text-lg">
                    {user?.username || "Administrator"}
                  </h3>

                  <p className="text-sm text-slate-400">{user?.email}</p>

                  <div className="mt-2 inline-flex px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold">
                    ADMIN
                  </div>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="text-cyan-400" size={18} />

                  <span className="text-sm text-slate-400">Users</span>
                </div>

                <p className="text-3xl font-black">{normalUsers.length}</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Home className="text-cyan-400" size={18} />

                  <span className="text-sm text-slate-400">Homes</span>
                </div>

                <p className="text-3xl font-black">{totalHomes}</p>
              </div>
            </div>

            {/* LOGOUT */}
            <div className="pt-2">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-500 hover:bg-red-600 transition-all font-semibold"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="flex-1 overflow-y-auto p-10">
          {/* HEADER */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-4xl font-black tracking-tight">
                User & Home Management
              </h2>

              <p className="text-slate-400 mt-2">
                Quản lý người dùng và cấp phát nhà
              </p>
            </div>

            <button
              onClick={fetchAdminData}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all"
            >
              <RefreshCw size={20} />
            </button>
          </div>

          {/* CREATE HOME */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Plus className="text-cyan-400" />

              <h3 className="text-2xl font-bold">Tạo Nhà Mới Cho User</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 outline-none"
              >
                {normalUsers.map((u) => (
                  <option key={u._id || u.id} value={u._id || u.id}>
                    {u.email}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Tên căn nhà"
                value={newHome.name}
                onChange={(e) =>
                  setNewHome({
                    ...newHome,
                    name: e.target.value,
                  })
                }
                className="bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 outline-none"
              />

              <input
                type="text"
                placeholder="Địa chỉ"
                value={newHome.address}
                onChange={(e) =>
                  setNewHome({
                    ...newHome,
                    address: e.target.value,
                  })
                }
                className="bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 outline-none"
              />
            </div>

            <button
              onClick={handleCreateHome}
              className="mt-5 bg-cyan-500 hover:bg-cyan-600 transition-all px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
            >
              <Plus size={18} />
              Create Home
            </button>
          </div>

          {/* USERS */}
          <div className="space-y-6">
            {users
              .sort((a, b) => {
                const roleA = (a.role || "").toLowerCase();

                const roleB = (b.role || "").toLowerCase();

                if (roleA === "admin" && roleB !== "admin") return -1;

                if (roleA !== "admin" && roleB === "admin") return 1;

                return 0;
              })
              .map((userItem) => {
                const isAdmin = (userItem.role || "").toLowerCase() === "admin";

                const homes = userItem.homes || userItem.homeIds || [];

                return (
                  <div
                    key={userItem._id || userItem.id}
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                  >
                    {/* USER INFO */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                      <div>
                        <div className="flex items-center gap-3">
                          <Mail size={18} className="text-cyan-400" />

                          <h3 className="text-xl font-bold">
                            {userItem.email}
                          </h3>
                        </div>

                        <p className="text-slate-500 text-sm mt-2">
                          ID: {userItem._id || userItem.id}
                        </p>
                      </div>

                      <div
                        className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${
                          isAdmin
                            ? "bg-cyan-500/20 text-cyan-400"
                            : "bg-slate-800"
                        }`}
                      >
                        {userItem.role || "user"}
                      </div>
                    </div>

                    {/* ADMIN KHÔNG HIỆN HOMES */}
                    {!isAdmin && (
                      <div>
                        <h4 className="text-sm uppercase tracking-widest text-slate-500 mb-4">
                          Homes
                        </h4>

                        {homes.length > 0 ? (
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {homes.map((home, index) => (
                              <div
                                key={home._id || home.id || index}
                                className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between"
                              >
                                <div>
                                  <h5 className="font-bold text-lg">
                                    {home.name || `Home ${index + 1}`}
                                  </h5>

                                  <p className="text-slate-500 text-sm mt-1">
                                    {home.address || "Chưa có địa chỉ"}
                                  </p>

                                  <p className="text-xs text-slate-600 mt-2">
                                    {home._id || home.id || "No ID"}
                                  </p>
                                </div>

                                {(home._id || home.id) && (
                                  <button
                                    onClick={() =>
                                      handleDeleteHome(home._id || home.id)
                                    }
                                    className="p-3 rounded-xl bg-red-500 hover:bg-red-600 transition-all"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="bg-slate-950 border border-dashed border-slate-800 rounded-2xl p-6 text-center text-slate-500">
                            User chưa có căn nhà nào
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </main>
      </div>

      {/* POPUP */}
      {popup.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 animate-[fadeIn_.2s_ease]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {popup.type === "success" && (
                  <CheckCircle2 className="text-green-400" size={28} />
                )}

                {(popup.type === "error" ||
                  popup.type === "warning" ||
                  popup.type === "confirm") && (
                  <AlertTriangle className="text-yellow-400" size={28} />
                )}

                <div>
                  <h3 className="text-xl font-bold text-white">
                    {popup.title}
                  </h3>

                  <p className="text-slate-400 mt-1">{popup.message}</p>
                </div>
              </div>

              <button
                onClick={closePopup}
                className="p-2 rounded-xl hover:bg-slate-800 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              {popup.type === "confirm" && (
                <button
                  onClick={closePopup}
                  className="px-5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 transition-all font-semibold"
                >
                  {popup.cancelText}
                </button>
              )}

              <button
                onClick={() => {
                  const action = popup.onConfirm;

                  closePopup();

                  if (action) action();
                }}
                className={`px-5 py-2 rounded-2xl font-semibold transition-all ${
                  popup.type === "error"
                    ? "bg-red-500 hover:bg-red-600"
                    : popup.type === "confirm"
                      ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                      : "bg-cyan-500 hover:bg-cyan-600"
                }`}
              >
                {popup.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
