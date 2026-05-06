import { useContext, useEffect, useState } from "react";
import { AdminContext } from "../../context/AdminContext";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";

const UsersList = () => {
  const { users, aToken, getAllUsers, deleteUser } = useContext(AdminContext);
  const { calculateAge } = useContext(AppContext);
  const [expandedUser, setExpandedUser] = useState(null);

  useEffect(() => {
    if (aToken) {
      getAllUsers();
    }
  }, [aToken]);

  return (
    <div className="w-full max-w-6xl m-5">
      <p className="mb-3 text-lg font-medium">All Patients (Users)</p>
      <div className="bg-white border border-gray-400 rounded text-sm min-h-[60vh] max-h-[80vh] overflow-y-scroll">
        <div className="hidden sm:grid grid-cols-[0.5fr_3fr_2fr_1fr_2fr_1fr] grid-flow-col py-3 px-6 border-b border-gray-400">
          <p>#</p>
          <p>Patient Info</p>
          <p>Email</p>
          <p>Age</p>
          <p>Phone</p>
          <p>Actions</p>
        </div>
        {[...users].reverse().map((user, index) => (
          <div key={index} className="border-b border-gray-400 hover:bg-gray-50">
            <div
              onClick={() => setExpandedUser(expandedUser === user._id ? null : user._id)}
              className="flex flex-wrap justify-between max-sm:gap-2 sm:grid sm:grid-cols-[0.5fr_3fr_2fr_1fr_2fr_1fr] items-center text-gray-500 py-3 px-6 cursor-pointer"
            >
              <p className="max-sm:hidden">{index + 1}</p>
              <div className="flex items-center gap-2">
                {user.image ? (
                  <img
                    className="w-8 h-8 rounded-full object-cover"
                    src={user.image}
                    alt=""
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                    {user.name[0]}
                  </div>
                )}
                <p>{user.name}</p>
              </div>
              <p>{user.email}</p>
              <p className="max-sm:hidden">{user.dob !== "Not Selected" ? calculateAge(user.dob) : "N/A"}</p>
              <p>{user.phone || "N/A"}</p>
              
              <div className="flex">
                <img
                  onClick={(e) => {
                    e.stopPropagation();
                    if(window.confirm("Are you sure you want to delete this user?")) {
                      deleteUser(user._id);
                    }
                  }}
                  className="w-8 cursor-pointer p-1 rounded-full hover:bg-red-100"
                  src={assets.cancel_icon}
                  title="Delete User"
                  alt="Delete"
                />
              </div>
            </div>
            
            {expandedUser === user._id && (
              <div className="px-6 pb-4 pt-2 bg-gray-50 text-xs text-gray-600 border-t border-gray-200">
                <p><strong>Full Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Phone:</strong> {user.phone}</p>
                <p><strong>Gender:</strong> {user.gender}</p>
                <p><strong>DOB:</strong> {user.dob}</p>
                <p><strong>Address:</strong> {user.address?.line1} {user.address?.line2}</p>
              </div>
            )}
          </div>
        ))}
        {users.length === 0 && (
          <p className="text-center py-10 text-gray-500">No users found.</p>
        )}
      </div>
    </div>
  );
};

export default UsersList;
