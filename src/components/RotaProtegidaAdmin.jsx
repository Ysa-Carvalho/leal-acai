// Trava de rota: só deixa passar pro admin se estaLogadoAdmin() for true.
import { Navigate, Outlet } from "react-router-dom";
import { estaLogadoAdmin } from "../services/storage";

export default function RotaProtegidaAdmin() {
  if (!estaLogadoAdmin()) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}
