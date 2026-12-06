import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Button, Drawer } from "antd";
import {
  DashboardOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  GiftOutlined,
  BankOutlined,
  CreditCardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UsergroupAddOutlined,
  FileTextOutlined,
  WalletOutlined,
  StarOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/appConfig";
import axios from "axios";
import "./Sidebar.css";

const { Sider } = Layout;

const Sidebar = ({ collapsed, onToggle, onLogout }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMainBusiness, setIsMainBusiness] = useState(false);
  const [businessCategory, setBusinessCategory] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  useEffect(() => {
    const checkIsMainBusiness = async () => {
      const storedToken = token || localStorage.getItem("token");
      const businessId = user?.id || localStorage.getItem("businessId");
      if (!storedToken || !businessId) return;
      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/auth/viewProfile`,
          { role_id: 2, id: Number(businessId) },
          { headers: { Authorization: `Bearer ${storedToken}` } },
        );
        if (res.data?.status && res.data?.data) {
          if (res.data.data?.is_main_business) {
            setIsMainBusiness(true);
          }
          // Extract business category
          const category = res.data.data.business_category || "";
          setBusinessCategory(category.toLowerCase());
        }
      } catch (err) {
        console.error("Failed to check main business status:", err);
      }
    };
    checkIsMainBusiness();
  }, [user, token]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);
      if (!mobile) {
        setDrawerVisible(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleDrawer = () => {
    setDrawerVisible(!drawerVisible);
  };

  const getItem = (label, key, icon, children) => ({
    key,
    icon,
    children,
    label,
  });

  const items = [
    getItem("Dashboard", "/dashboard", <DashboardOutlined />),
    getItem("Visit & Tier Data", "/visit-tier", <BarChartOutlined />),
    getItem("Customer History", "/customer-history", <ClockCircleOutlined />),
    getItem("Booking Management", "/bookings", <FileTextOutlined />),
    getItem("Leads & Quotations", "/leads", <FileTextOutlined />),
    getItem("Wallet & Earnings", "/wallet", <WalletOutlined />),
    getItem("Customer Reviews", "/reviews", <StarOutlined />),
    ...(isMainBusiness
      ? [
          getItem(
            "Associate Visit History",
            "/associate-visit-history",
            <ClockCircleOutlined />,
          ),
        ]
      : []),
    ...(isMainBusiness
      ? [getItem("Associate Mgmt", "/associate", <UsergroupAddOutlined />)]
      : []),
    getItem("Exclusive Offers", "/rewards", <GiftOutlined />),
    ...(businessCategory !== "restaurant"
      ? [getItem("Services", "/category-setup", <AppstoreOutlined />)]
      : []),
    getItem("Business Profile", "/profile", <BankOutlined />),
    getItem("Subscription", "/subscription-status", <CreditCardOutlined />),
    {
      key: "logout",
      icon: <LogOut />,
      label: "Logout",
      className: "logout-menu-item",
      style: { marginTop: "auto" },
    },
  ];

  const onMenuClick = (e) => {
    if (e.key === "logout") {
      onLogout?.();
      navigate("/login");
    } else {
      navigate(e.key);
      if (isMobile) {
        setDrawerVisible(false);
      }
    }
  };

  const selectedKey = location.pathname;

  const renderSidebar = () => (
    <Sider
      trigger={null}
      collapsible
      collapsed={!isMobile && collapsed}
      width={250}
      className="sidebar"
      style={{
        height: "100vh",
        position: isMobile ? "relative" : "fixed",
        left: 0,
        top: 0,
        zIndex: 10,
        backgroundColor: "#000000",
        boxShadow: "2px 0 8px 0 rgba(0, 0, 0, 0.15)",
        overflowY: "auto",
      }}
    >
      <div
        className="logo"
        style={{
          height: 64,
          display: "flex",
          justifyContent: "space-between",
          padding: "0 16px",
          background: "#000",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            height: "100px",
            padding: "0",
            overflow: "hidden",
            opacity: isMobile || !collapsed ? 1 : 0,
            transition: "opacity 0.2s",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "10px",
            }}
          >
            <img
              src="/images/logo.jpeg"
              alt="Creato Logo"
              style={{
                width: "289px",
                height: "143px",
                objectFit: "contain",
                display: "block",
                margin: "0 auto",
              }}
            />
          </div>
        </div>
      </div>

      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={onMenuClick}
        items={items}
        style={{
          height: "calc(100% - 64px)",
          display: "flex",
          flexDirection: "column",
          padding: "8px 0",
        }}
      />
    </Sider>
  );

  return (
    <div className="sidebar-wrapper">
      {isMobile ? (
        <>
          <Button
            type="text"
            icon={drawerVisible ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
            onClick={toggleDrawer}
            style={{
              position: "fixed",
              top: 16,
              left: 16,
              zIndex: 1001,
              color: "#001529",
              fontSize: "16px",
              width: 48,
              height: 48,
            }}
          />
          <Drawer
            placement="left"
            closable={false}
            onClose={toggleDrawer}
            open={drawerVisible}
            width={250}
            bodyStyle={{ padding: 0 }}
            headerStyle={{ display: "none" }}
          >
            {renderSidebar()}
          </Drawer>
        </>
      ) : (
        <>
          {renderSidebar()}
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={onToggle}
            style={{
              position: "fixed",
              left: collapsed ? 80 : 241,
              top: 16,
              zIndex: 1000,
              color: "#001529",
              fontSize: "18px",
              width: 48,
              height: 48,
              transition: "left 0.2s",
            }}
          />
        </>
      )}
    </div>
  );
};

export default Sidebar;
