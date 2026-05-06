import { useContext, useEffect } from "react";
import { AdminContext } from "../../context/AdminContext";

const statusBadge = (status) => {
  const map = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
        map[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
};

const PendingDoctors = () => {
  const { pendingDoctors, getPendingDoctors, approveDoctor, rejectDoctor, aToken } =
    useContext(AdminContext);

  useEffect(() => {
    if (aToken) getPendingDoctors();
  }, [aToken]);

  return (
    <div className="m-5 max-h-[90vh] overflow-y-scroll">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-medium">
          Pending Doctor Approvals{" "}
          {pendingDoctors.length > 0 && (
            <span className="ml-2 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full">
              {pendingDoctors.length}
            </span>
          )}
        </h1>
        <button
          onClick={getPendingDoctors}
          className="text-xs text-primary border border-primary px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-colors"
        >
          Refresh
        </button>
      </div>

      {pendingDoctors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm">No pending doctor applications</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white border border-gray-100 rounded-xl shadow-sm text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-left">
                <th className="p-3 font-medium">#</th>
                <th className="p-3 font-medium">Doctor</th>
                <th className="p-3 font-medium">Speciality</th>
                <th className="p-3 font-medium">Degree</th>
                <th className="p-3 font-medium">Experience</th>
                <th className="p-3 font-medium">Fees</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pendingDoctors.map((doc, idx) => (
                <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 text-gray-400">{idx + 1}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/40";
                        }}
                      />
                      <div>
                        <p className="font-medium text-gray-800">{doc.name}</p>
                        <p className="text-xs text-gray-400">{doc.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-gray-600">{doc.speciality}</td>
                  <td className="p-3 text-gray-600">{doc.degree}</td>
                  <td className="p-3 text-gray-600">{doc.experience}</td>
                  <td className="p-3 text-gray-600">${doc.fees}</td>
                  <td className="p-3">{statusBadge(doc.status)}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveDoctor(doc._id)}
                        className="px-3 py-1 bg-green-500 text-white text-xs rounded-full hover:bg-green-600 transition-colors font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectDoctor(doc._id)}
                        className="px-3 py-1 bg-red-500 text-white text-xs rounded-full hover:bg-red-600 transition-colors font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PendingDoctors;
