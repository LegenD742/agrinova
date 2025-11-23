
import React, { useState, useEffect } from "react";
import { useAuthStore } from "../../lib/store";
import { useNavigate } from "react-router-dom";

const People = () => {
  const navigate = useNavigate();

  const getmsg = useAuthStore((s) => s.getmsg);
  const getpeople = useAuthStore((s) => s.getpeople);
  const messageUser = useAuthStore((s) => s.messageUser ?? []);

  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);
  useEffect(() => {
  console.log("Logged in role:", useAuthStore.getState().AuthUser?.role);
}, []);
  // 🔥 Fetch users ONCE when the component loads
  useEffect(() => {
    getpeople();
  }, []);
  

  useEffect(() => {
    setFiltered(messageUser);
  }, [messageUser]);

  useEffect(() => {
    const list = messageUser ?? [];

    if (!search.trim()) {
      setFiltered(list);
    } else {
      setFiltered(
        list.filter((p) =>
          p.name?.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, messageUser]);

  const openChat = async (user) => {
    await getmsg(user._id);

    useAuthStore.setState({
      currentChatuser: user,
    });
  };

  return (
    <div className="h-full flex flex-col bg-green-50 border-r border-base-300">
      
      {/* Header */}
      <div className="bg-green-200 border-b flex justify-between items-center py-3 px-4">
        <h1
          className="text-2xl font-bold cursor-pointer"
          onClick={() => navigate("/")}
        >
          🔙
        </h1>
        <h1 className="text-lg font-semibold">Chats 💬</h1>
      </div>

      {/* Search Bar */}
      <div className="p-3">
        <input
          type="text"
          placeholder="Search..."
          className="input input-bordered w-full px-3 py-2 rounded-lg input-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Users List */}
      <div className="overflow-y-auto flex-1 px-3 space-y-2">
        {filtered.length > 0 ? (
          filtered.map((item, index) => (
            <div
              key={index}
              onClick={() => openChat(item)}
              className="flex items-center gap-3 p-3 hover:bg-green-200 rounded-md cursor-pointer transition"
            >
              <div className="avatar placeholder">
                <div className="bg-green-400 text-white w-12 h-12 rounded-full flex items-center justify-center">
                  {item.name.charAt(0).toUpperCase()}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex justify-between">
                  <p className="capitalize font-semibold">{item.name}</p>
                  <p className="text-xs opacity-50">Today</p>
                </div>
                <p className="text-sm text-green-700 opacity-70">
                  Start Chat
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-sm text-base-content/70 py-5">
            No matches found 😢
          </p>
        )}
      </div>
    </div>
  );
};

export default People;
