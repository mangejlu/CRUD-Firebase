"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase.config";

type Empleado = {
  id: string;
  nombre: string;
  puesto: string;
  activo: boolean;
  creado: number;
};

const COLECCION = "empleados";

export default function Home() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [nombre, setNombre] = useState("");
  const [puesto, setPuesto] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editPuesto, setEditPuesto] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // READ
  const fetchEmpleados = async () => {
    try {
      const q = query(collection(db, COLECCION), orderBy("creado", "asc"));
      const snapshot = await getDocs(q);
      setEmpleados(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Empleado)
      );
      setError("");
    } catch (err) {
      console.log("Error al consultar: ", err);
      setError("No se pudo conectar con Firebase.");
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmpleados();
  }, []);

  // CREATE
  const handleAdd = async () => {
    if (!nombre.trim() || !puesto.trim()) return;

    const nuevo = {
      nombre: nombre.trim(),
      puesto: puesto.trim(),
      activo: true,
      creado: Date.now(),
    };

    try {
      const ref = await addDoc(collection(db, COLECCION), nuevo);
      setEmpleados((prev) => [...prev, { id: ref.id, ...nuevo }]);
      setNombre("");
      setPuesto("");
    } catch (err) {
      console.log("Error al agregar: ", err);
      setError("No se pudo agregar el empleado.");
    }
  };

  // UPDATE (activo / inactivo)
  const toggleActivo = async (id: string, activo: boolean) => {
    try {
      await updateDoc(doc(db, COLECCION, id), { activo: !activo });
      setEmpleados((prev) =>
        prev.map((e) => (e.id === id ? { ...e, activo: !activo } : e))
      );
    } catch (err) {
      console.log("Error al actualizar: ", err);
      setError("No se pudo actualizar el empleado.");
    }
  };

  // UPDATE (editar datos)
  const startEdit = (empleado: Empleado) => {
    setEditId(empleado.id);
    setEditNombre(empleado.nombre);
    setEditPuesto(empleado.puesto);
  };

  const handleEdit = async (id: string) => {
    if (!editNombre.trim() || !editPuesto.trim()) return;

    const cambios = { nombre: editNombre.trim(), puesto: editPuesto.trim() };

    try {
      await updateDoc(doc(db, COLECCION, id), cambios);
      setEmpleados((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...cambios } : e))
      );
      setEditId(null);
    } catch (err) {
      console.log("Error al editar: ", err);
      setError("No se pudo editar el empleado.");
    }
  };

  // DELETE
  const handleDelete = async (id: string) => {
    if (!id) return;

    try {
      await deleteDoc(doc(db, COLECCION, id));
      setEmpleados((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.log("Error al borrar: ", err);
      setError("No se pudo borrar el empleado.");
    }
  };

  const activos = empleados.filter((e) => e.activo).length;
  const porcentaje = empleados.length
    ? Math.round((activos / empleados.length) * 100)
    : 0;

  return (
    <main className="page">
      <section className="card">
        <header className="header">
          <div>
            <h1>Empleados</h1>
            <p className="subtitle">
              {empleados.length === 0
                ? "Empieza agregando a alguien"
                : `${activos} de ${empleados.length} activos`}
            </p>
          </div>
          <span className="badge">{porcentaje}%</span>
        </header>

        <div className="progress">
          <div className="progress-bar" style={{ width: `${porcentaje}%` }} />
        </div>

        {error && <p className="error">{error}</p>}

        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
        >
          <div className="form-fields">
            <input
              type="text"
              placeholder="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            <input
              type="text"
              placeholder="Puesto"
              value={puesto}
              onChange={(e) => setPuesto(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn-add"
            disabled={!nombre.trim() || !puesto.trim()}
          >
            + Agregar
          </button>
        </form>

        {loading && <p className="empty">Cargando...</p>}

        {!loading && empleados.length === 0 && (
          <div className="empty">
            <span className="empty-icon">👥</span>
            <p>Todavía no hay empleados registrados.</p>
          </div>
        )}

        <ul className="list">
          {empleados.map((empleado) => (
            <li
              key={empleado.id}
              className={`item ${empleado.activo ? "item-on" : "item-off"}`}
            >
              {editId === empleado.id ? (
                <form
                  className="edit-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleEdit(empleado.id);
                  }}
                >
                  <div className="edit-fields">
                    <input
                      type="text"
                      value={editNombre}
                      autoFocus
                      onChange={(e) => setEditNombre(e.target.value)}
                      onKeyDown={(e) => e.key === "Escape" && setEditId(null)}
                    />
                    <input
                      type="text"
                      value={editPuesto}
                      onChange={(e) => setEditPuesto(e.target.value)}
                      onKeyDown={(e) => e.key === "Escape" && setEditId(null)}
                    />
                  </div>
                  <button type="submit" className="btn-save">
                    Guardar
                  </button>
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setEditId(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <button
                    className="check"
                    title={empleado.activo ? "Marcar inactivo" : "Marcar activo"}
                    onClick={() => toggleActivo(empleado.id, empleado.activo)}
                  >
                    {empleado.activo && "✓"}
                  </button>
                  <div className="info">
                    <p className="name">{empleado.nombre}</p>
                    <p className="puesto">{empleado.puesto}</p>
                  </div>
                  <div className="actions">
                    <button
                      className="icon-btn"
                      title="Editar"
                      onClick={() => startEdit(empleado)}
                    >
                      ✏️
                    </button>
                    <button
                      className="icon-btn icon-delete"
                      title="Borrar"
                      onClick={() => handleDelete(empleado.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
