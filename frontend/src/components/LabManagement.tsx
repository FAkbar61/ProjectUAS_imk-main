import React, { useState } from "react";
import {
  FlaskConical,
  Pencil,
  Save,
  X,
  Users,
  Power,
  PowerOff,
} from "lucide-react";
import { useLabs, useUpdateLab } from "@/hooks/useLabs";
import type { Lab } from "@/types";

const LAB_ICONS: Record<string, string> = {
  "Laboratorium Teknik Informatika": "💻",
  "Laboratorium Sistem Informasi": "🖥️",
  "Laboratorium Biologi": "🔬",
  "Laboratorium Kimia": "⚗️",
  "Laboratorium Fisika": "⚡",
  "Laboratorium Matematika": "📐",
  "Laboratorium Agribisnis": "🌾",
  "Laboratorium Teknik Pertambangan": "⛏️",
};

export default function LabManagement() {
  const { data: labs, isLoading } = useLabs();
  const updateLab = useUpdateLab();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Lab>>({});

  const startEdit = (lab: Lab) => {
    setEditingId(lab.id);
    setEditData({
      name: lab.name,
      capacity: lab.capacity,
      description: lab.description,
      equipment: lab.equipment,
      isActive: lab.isActive,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async (id: string) => {
    await updateLab.mutateAsync({ id, ...editData });
    cancelEdit();
  };

  const toggleActive = async (lab: Lab) => {
    await updateLab.mutateAsync({ id: lab.id, isActive: !lab.isActive });
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {(labs ?? []).map((lab) => {
        const isEditing = editingId === lab.id;
        const icon = LAB_ICONS[lab.name] ?? "🔭";

        return (
          <div
            key={lab.id}
            className={`border rounded-xl p-4 transition-all duration-200 ${
              isEditing
                ? "border-navy-700 bg-navy-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            {isEditing ? (
              /* Edit mode */
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{icon}</span>
                  <span className="font-semibold text-navy-900 text-sm">
                    Edit Laboratorium
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Nama
                    </label>
                    <input
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Kapasitas
                    </label>
                    <input
                      type="number"
                      value={editData.capacity}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          capacity: parseInt(e.target.value),
                        })
                      }
                      className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div
                        onClick={() =>
                          setEditData({
                            ...editData,
                            isActive: !editData.isActive,
                          })
                        }
                        className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer ${
                          editData.isActive ? "bg-emerald-500" : "bg-gray-300"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            editData.isActive
                              ? "translate-x-5"
                              : "translate-x-1"
                          }`}
                        />
                      </div>
                      <span className="text-sm text-gray-700">
                        {editData.isActive ? "Aktif" : "Non-aktif"}
                      </span>
                    </label>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Deskripsi
                    </label>
                    <textarea
                      value={editData.description}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        })
                      }
                      rows={2}
                      className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 resize-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Peralatan (pisahkan dengan koma)
                    </label>
                    <input
                      value={editData.equipment?.join(", ")}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          equipment: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => saveEdit(lab.id)}
                    disabled={updateLab.isPending}
                    className="flex items-center gap-1.5 px-4 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Simpan
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              /* View mode */
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center text-2xl flex-shrink-0">
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">
                      {lab.name}
                    </h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        lab.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {lab.isActive ? "Aktif" : "Non-aktif"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-gray-500 text-xs flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {lab.capacity} orang
                    </span>
                    <span className="text-gray-400 text-xs flex items-center gap-1">
                      <FlaskConical className="w-3 h-3" />
                      {lab.equipment.length} peralatan
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    id={`toggle-lab-${lab.id}`}
                    onClick={() => toggleActive(lab)}
                    disabled={updateLab.isPending}
                    className={`p-1.5 rounded-lg transition-all ${
                      lab.isActive
                        ? "text-emerald-600 hover:bg-emerald-50"
                        : "text-red-500 hover:bg-red-50"
                    }`}
                    title={lab.isActive ? "Non-aktifkan" : "Aktifkan"}
                  >
                    {lab.isActive ? (
                      <Power className="w-4 h-4" />
                    ) : (
                      <PowerOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    id={`edit-lab-${lab.id}`}
                    onClick={() => startEdit(lab)}
                    className="p-1.5 rounded-lg text-navy-700 hover:bg-navy-50 transition-all"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
