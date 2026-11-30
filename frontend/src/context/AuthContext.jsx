
import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
const Ctx=createContext(null);
export function AuthProvider({children}) {
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{if(localStorage.getItem("studentfund_token"))api.get("/auth/me").then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem("studentfund_token")).finally(()=>setLoading(false));else setLoading(false)},[]);
 const login=async(data)=>{const r=await api.post("/auth/login",data);localStorage.setItem("studentfund_token",r.data.token);setUser(r.data.user);return r.data.user};
 const register=async(data)=>{const r=await api.post("/auth/register",data);localStorage.setItem("studentfund_token",r.data.token);setUser(r.data.user);return r.data.user};
 const logout=()=>{localStorage.removeItem("studentfund_token");setUser(null)};
 return <Ctx.Provider value={{user,loading,login,register,logout,setUser}}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
