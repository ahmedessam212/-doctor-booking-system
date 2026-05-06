import { useContext, useState } from "react";
import { AdminContext } from "../context/AdminContext";

const DoctorCard = ({ doctor }) => {
  const { changeAvailability, deleteDoctor } = useContext(AdminContext);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="border border-indigo-200 rounded-xl max-w-56 overflow-hidden cursor-pointer group relative flex flex-col">
      <div onClick={() => setShowDetails(!showDetails)}>
        <img
          className="bg-indigo-50 group-hover:bg-primary transition-all duration-500"
          src={doctor.image}
          alt={doctor.name}
        />
        <div className="p-4">
          <p className="text-neutral-800 text-lg font-medium">{doctor.name}</p>
          <p className="text-zinc-600 text-sm">{doctor.speciality}</p>
          <div className="flex items-center mt-2 gap-1 text-sm">
            <input 
              onClick={(e) => e.stopPropagation()} 
              onChange={() => changeAvailability(doctor._id)} 
              type="checkbox" 
              checked={doctor.available} 
            />
            <p>Available</p>
          </div>
          {showDetails && (
            <div className="mt-4 text-xs text-gray-600 border-t pt-2">
              <p><strong>Degree:</strong> {doctor.degree}</p>
              <p><strong>Experience:</strong> {doctor.experience}</p>
              <p><strong>Fees:</strong> ${doctor.fees}</p>
              <p><strong>Email:</strong> {doctor.email}</p>
              <p><strong>Address:</strong> {doctor.address?.line1}, {doctor.address?.line2}</p>
              <p className="mt-1"><strong>About:</strong> {doctor.about}</p>
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if(window.confirm("Are you sure you want to delete this doctor?")) {
                deleteDoctor(doctor._id);
              }
            }}
            className="w-full mt-4 bg-red-500 text-white text-sm py-2 rounded-full hover:bg-red-600 transition-all shadow"
          >
            Remove Doctor
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
