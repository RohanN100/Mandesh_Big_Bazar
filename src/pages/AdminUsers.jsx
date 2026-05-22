import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Shield,
  ShieldOff,
  UserPlus,
  UserMinus,
  Trash2,
  MoreVertical,
  X,
  Plus,
  Minus,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'User' });
  const [pointsAmount, setPointsAmount] = useState(0);

  const formatDate = (dateString) => {
    if (!dateString || dateString === 'null') return 'Never Logged In';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; 
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).replace(/,/, ' •');
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const data = await api.getAllUsers(); // ✅ सही API

      console.log("🔥 USERS DATA:", data); // ✅ STEP 3 (यह line add करनी है)

      setUsers(data);

    } catch (err) {
      console.log(err);
      alert("Failed to load users ❌");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    const added = await api.addUser(newUser);
    setUsers(prev => [added, ...prev]);
    setIsAddUserModalOpen(false);
    setNewUser({ name: '', email: '', role: 'User' });
  };

  const handleToggleStatus = async (user) => {
    try {
      let response;

      if (user.blocked) {
        response = await api.unblockUser(user.id);
      } else {
        response = await api.blockUser(user.id);
      }

      console.log("API Response:", response);
      alert(response); // "User Blocked ❌"

      // 🔥 UI manually update करेंगे
      setUsers(prev =>
        prev.map(u =>
          u.id === user.id
            ? { ...u, blocked: !u.blocked }
            : u
        )
      );

    } catch (err) {
      console.log(err);
      alert("Action failed ❌");
    }
  };

const handleModifyPoints = async (type, e) => {
  if (e) e.preventDefault(); // 🔥 stop form submit

  try {
    if (!pointsAmount || pointsAmount <= 0) {
      alert("Enter valid points");
      return;
    }

    const amount = type === "add" ? pointsAmount : -pointsAmount;

    console.log("Sending points:", amount);

    const updatedUser = await api.updateUserPoints(
      selectedUser.id,
      amount
    );

    console.log("Updated user:", updatedUser);

    // 🔥 UI update
    setUsers(prev =>
      prev.map(u =>
        u.id === selectedUser.id ? updatedUser : u
      )
    );

    setIsPointsModalOpen(false);
    setPointsAmount(0);

  } catch (err) {
    console.log(err);
    alert("Points update failed ❌");
  }
};

  const filteredUsers = users.filter(u =>
    (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
    (u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || false)
  );
 const handleMakeAdmin = async (user) => {
  try {
    await api.makeAdmin(user.id);

    // 🔥 UI update
    setUsers(prev =>
      prev.map(u =>
        u.id === user.id ? { ...u, role: "ADMIN" } : u
      )
    );

    alert("User promoted to Admin 👑");

  } catch (err) {
    console.log(err);
    alert("Only Main Admin can do this ❌");
  }
};

const handleRemoveAdmin = async (user) => {
  try {
    await api.removeAdmin(user.id);

    setUsers(prev =>
      prev.map(u =>
        u.id === user.id ? { ...u, role: "CUSTOMER" } : u
      )
    );

    alert("Admin removed successfully 👤");

  } catch (err) {
    console.log(err);
    alert("Failed ❌");
  }
};

  const adminCount = (users || []).filter(u => {
    const role = u.role?.toUpperCase() || '';
    return role.includes('ADMIN');
  }).length;

  const canPromote = currentUser?.role?.toUpperCase()?.includes('ADMIN');

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] shadow-sm font-medium"
          />
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
        </div>

        <div className="flex items-center gap-3">
          {canPromote && (
            <button
              onClick={() => setIsAddUserModalOpen(true)}
              className="bg-[#2b5c3f] text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 hover:bg-[#1f422e] transition-all shadow-lg"
            >
              <UserPlus className="w-4 h-4" /> Add User
            </button>
          )}
          <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-black text-gray-700 uppercase tracking-widest">{adminCount} Admins</span>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2b5c3f]" />
            <span className="text-xs font-black text-gray-700 uppercase tracking-widest">{users.length} Total Users</span>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Profile</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Role</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Points Balance</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Last Activity</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-gray-400 font-bold animate-pulse">Loading Users...</td></tr>
              ) : filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-green-50 text-[#2b5c3f] rounded-2xl flex items-center justify-center font-black border border-green-100 shadow-sm flex-shrink-0">
                        {u.name?.substring(0, 2).toUpperCase() || 'US'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">{u.name || 'Anonymous User'}</p>
                        <p className="text-[10px] text-gray-400 truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${u.status === 'Active' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${u.role?.toUpperCase()?.includes('MAIN') ? 'bg-orange-500' :
                          u.role?.toUpperCase()?.includes('ADMIN') ? 'bg-blue-500' :
                            'bg-green-500'
                        }`} />
                      <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest">
                        {u.role?.toUpperCase()?.includes('MAIN') ? 'Main Admin' :
                          u.role?.toUpperCase()?.includes('ADMIN') ? 'Admin' : 'User'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="bg-yellow-50 text-yellow-700 font-black px-3 py-1 rounded-full border border-yellow-100 text-xs shadow-sm">
                       {u.rewardPoints} pts
                      </div>
                      <button
                        onClick={() => { setSelectedUser(u); setIsPointsModalOpen(true); }}
                        className="p-1.5 hover:bg-yellow-100 text-yellow-600 rounded-lg transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-semibold text-gray-600 italic">
                      {formatDate(u.lastLogin || u.lastLoginTime || u.last_login || u.loginTime || u.updatedAt)}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2 transition-opacity">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        title={u.blocked ? 'Unblock User' : 'Block User'}
                        className={`p-2 rounded-xl transition-all ${u.blocked
                            ? 'hover:bg-green-50 text-green-600'
                            : 'hover:bg-red-50 text-red-500'
                          }`}
                      >
                        {u.blocked
                          ? <Shield className="w-4 h-4" />
                          : <ShieldOff className="w-4 h-4" />
                        }
                      </button>

                      {/* Make Admin Button */}
                      {canPromote && !u.role?.toUpperCase()?.includes('ADMIN') && (
                        <button
                          onClick={() => handleMakeAdmin(u)}
                          title="Promote to Admin"
                          className="group relative p-2.5 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 text-orange-600 hover:from-orange-100 hover:to-orange-200 border border-orange-200 shadow-sm hover:shadow-md transition-all duration-200 active:scale-95"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold px-2 py-1 rounded-md bg-black text-white opacity-0 group-hover:opacity-100 transition-all">
                            Make Admin
                          </span>
                        </button>
                      )}

                      {/* Remove Admin Button */}
                      {canPromote && u.role?.toUpperCase()?.includes('ADMIN') && !u.role?.toUpperCase()?.includes('MAIN') && (
                        <button
                          onClick={() => handleRemoveAdmin(u)}
                          title="Remove Admin"
                          className="group relative p-2.5 rounded-xl bg-gradient-to-br from-red-50 to-red-100 text-red-600 hover:from-red-100 hover:to-red-200 border border-red-200 shadow-sm hover:shadow-md transition-all duration-200 active:scale-95"
                        >
                          <UserMinus className="w-4 h-4" />
                          <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold px-2 py-1 rounded-md bg-black text-white opacity-0 group-hover:opacity-100 transition-all">
                            Remove Admin
                          </span>
                        </button>
                      )}

                      <button
                        onClick={() => { setSelectedUser(u); setIsDetailsModalOpen(true); }}
                        title="View Details"
                        className="p-2 hover:bg-gray-100 text-gray-600 rounded-xl transition-all"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>


      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-green-50/50">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">New Enrollment</h3>
              <button onClick={() => setIsAddUserModalOpen(false)} className="p-2 hover:bg-white rounded-xl shadow-sm"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleAddUser} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Display Name</label>
                  <input
                    required
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 focus:border-[#2b5c3f] rounded-xl outline-none font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Email Address</label>
                  <input
                    type="email" required
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 focus:border-[#2b5c3f] rounded-xl outline-none font-bold"
                  />
                </div>
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-center gap-3">
                  <Shield className="w-5 h-5 text-blue-500" />
                  <p className="text-[10px] font-bold text-gray-500 leading-tight">By default, users are created with <span className="text-blue-600">User</span> privileges.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setIsAddUserModalOpen(false)} className="flex-1 py-4 border border-gray-200 rounded-xl font-black text-xs uppercase text-gray-400 tracking-widest">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-[#2b5c3f] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100">Enroll User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Points Management Modal */}
      {isPointsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-yellow-50/50">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Manage Points</h3>
              <button
                onClick={() => setIsPointsModalOpen(false)}
                className="p-2 hover:bg-white rounded-xl transition-all shadow-sm"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="text-center space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Adjust balance for</p>
                <p className="text-xl font-black text-gray-900 leading-tight">{selectedUser?.name}</p>
                <div className="inline-block mt-2 bg-yellow-100 text-yellow-700 font-bold px-4 py-1.5 rounded-full text-sm">
                  Current: {selectedUser?.points} pts
                </div>
              </div>

              <div className="space-y-4">
                <input
                  type="number"
                  value={pointsAmount}
                  onChange={(e) => setPointsAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="Enter point amount"
                  className="w-full text-center py-4 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-[#f59e0b] focus:outline-none text-2xl font-black text-gray-900 transition-all shadow-inner"
                />

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleModifyPoints('deduct')}
                    className="flex items-center justify-center gap-2 py-4 border-2 border-red-100 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-50 transition-all"
                  >
                    <Minus className="w-4 h-4" /> Deduct
                  </button>
                  <button
                    onClick={() => handleModifyPoints('add')}
                    className="flex items-center justify-center gap-2 py-4 bg-[#2b5c3f] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#1f422e] transition-all shadow-lg shadow-green-100"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>

                  {canPromote && selectedUser?.role?.toUpperCase()?.includes("ADMIN") && !selectedUser?.role?.toUpperCase()?.includes("MAIN") && (
                    <button
                      onClick={() => handleRemoveAdmin(selectedUser)}
                      title="Remove Admin"
                      className="group relative p-2.5 rounded-xl bg-gradient-to-br from-red-50 to-red-100 text-red-600 hover:from-red-100 hover:to-red-200 border border-red-200 shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 col-span-2 mt-2"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <ShieldOff className="w-4 h-4" />
                        <span>Remove Admin Privileges</span>
                      </div>
                      <span className="absolute -top-9 left-1/2 -translate-x-1/2 text-[10px] font-bold px-2 py-1 rounded-md bg-black text-white opacity-0 group-hover:opacity-100 transition-all">
                        Remove Admin
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details / History Modal */}
      {isDetailsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 text-[#2b5c3f] rounded-2xl flex items-center justify-center font-black border border-green-100 shadow-sm">
                  {selectedUser?.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">{selectedUser?.name}</h3>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">User Profile & Activity</p>
                </div>
              </div>
              <button onClick={() => setIsDetailsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-all"><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h4 className="border-b border-gray-50 pb-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">Account Overview</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</span><span className="text-sm font-medium text-gray-900">{selectedUser?.email}</span></div>
                  <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Status</span><span className="text-sm font-black text-green-600">{selectedUser?.status}</span></div>
                  <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Reward Pts</span><span className="text-sm font-black text-orange-500">{selectedUser?.points}</span></div>
                  <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Join Date</span><span className="text-sm font-black text-[#2b5c3f] tracking-tight">{formatDate(selectedUser?.createdAt)}</span></div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="border-b border-gray-50 pb-2 text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center justify-between">
                  Recent Activity
                  <span className="bg-gray-100 text-gray-400 px-2 py-0.5 rounded text-[8px]">Live Feed</span>
                </h4>
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {[
                    { event: 'Logged in to new device', time: '2h ago', icon: CheckCircle2, color: 'green' },
                    { event: 'Added points via Reward System', time: '5h ago', icon: AlertCircle, color: 'orange' },
                    { event: 'Browsed Fruits & Vegetables', time: '1d ago', icon: CheckCircle2, color: 'blue' },
                    { event: 'Placed order #ORD-123457', time: '3d ago', icon: CheckCircle2, color: 'green' }
                  ].map((act, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className={`mt-1 w-2 h-2 rounded-full bg-${act.color}-500 shadow-sm`} />
                      <div>
                        <p className="text-xs font-bold text-gray-800 tracking-tight">{act.event}</p>
                        <p className="text-[10px] font-bold text-gray-400 mt-0.5">{act.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between gap-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full History Required?</p>
              <button className="bg-white border border-gray-200 px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest text-[#2b5c3f] hover:bg-gray-50 transition-all shadow-sm">
                Export User PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
