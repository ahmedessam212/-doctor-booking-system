import { useContext } from "react";
import { AdminContext } from "../context/AdminContext";
import { NavLink } from "react-router-dom";
import { assets } from "../assets/assets";
import { DoctorContext } from "../context/DoctorContext";

const doctorNavLinks = [
  { to: "/doctor/dashboard", icon: assets.home_icon, label: "Dashboard" },
  {
    to: "/doctor/appointments",
    icon: assets.appointment_icon,
    label: "My Appointments",
  },
  { to: "/doctor/profile", icon: assets.people_icon, label: "Profile" },
];

const Sidebar = () => {
  const { aToken, pendingDoctors } = useContext(AdminContext);
  const { dToken } = useContext(DoctorContext);

  const adminNavLinks = [
    { to: "/admin/dashboard", icon: assets.home_icon, label: "Dashboard" },
    {
      to: "/admin/all-appointments",
      icon: assets.appointment_icon,
      label: "All Appointments",
    },
    { to: "/admin/add-doctor", icon: assets.add_icon, label: "Add Doctor" },
    { to: "/admin/doctors-list", icon: assets.home_icon, label: "Doctor List" },
    {
      to: "/admin/pending-doctors",
      icon: assets.people_icon,
      label: "Pending Approvals",
      badge: pendingDoctors?.length || 0,
    },
    { to: "/admin/users-list", icon: assets.patients_icon, label: "Users List" },
  ];

  return (
    <div className="min-h-screen bg-white border-r">
      {(aToken || dToken) && (
        <ul className="text-[#515151] mt-5">
          {(aToken ? adminNavLinks : doctorNavLinks).map(
            ({ to, icon, label, badge }) => (
              <NavLink
                className={({ isActive }) =>
                  `flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-60 lg:min-w-72 cursor-pointer ${
                    isActive ? "bg-[#F2F3FF] border-r-4 border-primary" : ""
                  }`
                }
                key={to}
                to={to}
              >
                <img src={icon} alt={label} />
                <p className="hidden md:block flex-1">{label}</p>
                {badge > 0 && (
                  <span className="hidden md:inline-flex items-center justify-center w-5 h-5 bg-yellow-500 text-white text-xs rounded-full font-bold">
                    {badge}
                  </span>
                )}
              </NavLink>
            )
          )}
        </ul>
      )}
    </div>
  );
};

export default Sidebar;
