"use client";
import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { apiFetch, getErrorMessage, isAbortError } from "@/lib/api-client";
import { ErrorRetryBox } from "@/components/ui/FetchState";
import { Search, Plus, Trash2, Edit3, X, Upload, Loader2 } from "lucide-react";

interface ServiceData {
  _id: string;
  title: string;
  slug: string;
  order: number;
  icon: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  features: string[];
  process: Array<{ step: string; title: string; description: string }>;
  isActive: boolean;
  createdAt: string;
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceData[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    order: "0",
    icon: "Zap",
    shortDescription: "",
    description: "",
    imageUrl: "",
    features: "",
    process: "",
    isActive: true,
  });
  const limit = 10;

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchServices = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
      if (search) params.set("search", search);
      const data = await apiFetch<{ services: ServiceData[]; total: number }>(`/api/admin/services?${params}`, { signal });
      if (!signal?.aborted) {
        setServices(data.services || []);
        setTotal(data.total || 0);
      }
    } catch (err) {
      if (isAbortError(err)) return;
      const msg = getErrorMessage(err, "Failed to load services");
      setError(msg);
      toast.error(msg);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const controller = new AbortController();
    fetchServices(controller.signal);
    return () => controller.abort();
  }, [fetchServices]);

  const resetForm = () => {
    setForm({ title: "", slug: "", order: "0", icon: "Zap", shortDescription: "", description: "", imageUrl: "", features: "", process: "", isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = async (id: string) => {
    try {
      const s = await apiFetch<ServiceData>(`/api/admin/services/${id}`);
      setForm({
        title: s.title,
        slug: s.slug,
        order: s.order?.toString() || "0",
        icon: s.icon || "Zap",
        shortDescription: s.shortDescription || "",
        description: s.description || "",
        imageUrl: s.imageUrl || "",
        features: (s.features || []).join("\n"),
        process: (s.process || []).map((p: { step: string; title: string; description: string }) => `${p.step}||${p.title}||${p.description}`).join("\n"),
        isActive: s.isActive,
      });
      setEditingId(id);
      setShowForm(true);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load service"));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error("Title and slug are required");
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...form,
        order: parseInt(form.order) || 0,
        features: form.features.split("\n").map((f: string) => f.trim()).filter(Boolean),
        process: form.process.split("\n").map((line: string) => {
          const parts = line.split("||");
          return { step: parts[0]?.trim() || "", title: parts[1]?.trim() || "", description: parts[2]?.trim() || "" };
        }).filter((p: { step: string }) => p.step),
      };
      const url = editingId ? `/api/admin/services/${editingId}` : "/api/admin/services";
      const method = editingId ? "PUT" : "POST";
      await apiFetch(url, {
        method,
        body: JSON.stringify(body),
      });
      toast.success(editingId ? "Service updated" : "Service created");
      resetForm();
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save service"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      await apiFetch(`/api/admin/services/${id}`, { method: "DELETE" });
      toast.success("Service deleted");
      fetchServices();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete service"));
    }
  };

  const inputClass = "w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 outline-none text-sm transition-all";
  const labelClass = "block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Services</h1>
          <p className="text-slate-600 mt-1 text-xs sm:text-sm">Manage enterprise services and offering catalog</p>
        </div>
        <button type="button" onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary text-xs py-2 px-4 sm:text-sm gap-2">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" onClick={() => resetForm()}>
          <div className="bg-white border border-slate-200 text-slate-900 rounded-3xl p-6 sm:p-8 w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-thin shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">{editingId ? "Edit Service" : "New Service"}</h2>
              <button type="button" onClick={resetForm} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Title</label>
                  <input type="text" required value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") })}
                    className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Slug</label>
                  <input type="text" required value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Order</label>
                  <input type="number" min="0" value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Icon Name</label>
                  <input type="text" value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Short Description</label>
                <textarea value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className={`${inputClass} resize-none`} rows={2} />
              </div>
              <div>
                <label className={labelClass}>Full Description</label>
                <textarea value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={`${inputClass} resize-none`} rows={3} />
              </div>
              <div>
                <label className={labelClass}>Image</label>
                <div className="flex gap-2">
                  <input type="text" value={form.imageUrl} placeholder="URL or upload file"
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className={inputClass} />
                  <label className="btn-secondary text-sm py-2 px-3.5 cursor-pointer shrink-0">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          fd.append("folder", "services");
                          const data = await apiFetch<{ url?: string }>("/api/upload", { method: "POST", body: fd, timeoutMs: 30000 });
                          if (data.url) {
                            setForm((prev) => ({ ...prev, imageUrl: data.url! }));
                            toast.success("Image uploaded");
                          }
                        } catch (err) {
                          toast.error(getErrorMessage(err, "Upload failed"));
                        } finally {
                          setUploading(false);
                          e.target.value = "";
                        }
                      }} />
                  </label>
                </div>
                {form.imageUrl && (
                  <img src={form.imageUrl} alt="" className="mt-2.5 h-20 rounded-xl object-cover border border-slate-200" />
                )}
              </div>
              <div>
                <label className={labelClass}>Features (one per line)</label>
                <textarea value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  className={`${inputClass} resize-none`} rows={3} />
              </div>
              <div>
                <label className={labelClass}>Process steps (step||title||description per line)</label>
                <textarea value={form.process}
                  onChange={(e) => setForm({ ...form, process: e.target.value })}
                  placeholder="1||Discovery||Understand your business needs"
                  className={`${inputClass} resize-none`} rows={3} />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                <input type="checkbox" checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4" />
                <span className="text-sm font-medium text-slate-700">Active and visible to clients</span>
              </label>
              <div className="flex gap-3 pt-3">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center text-sm py-2.5 disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Update Service" : "Create Service"}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary text-sm py-2.5 px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="text" value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search services..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none text-sm transition-all shadow-sm" />
      </div>

      {error ? (
        <ErrorRetryBox title="Could not load services" message={error} onRetry={() => fetchServices()} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Order</th>
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Icon</th>
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Features</th>
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3.5 font-bold text-slate-600 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-500">Loading services...</td></tr>
                ) : services.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-500">No services found</td></tr>
                ) : (
                  services.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 text-slate-600 font-mono text-xs">{s.order}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {s.imageUrl && (
                            <img src={s.imageUrl} alt={s.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
                          )}
                          <span className="font-semibold text-slate-900">{s.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-brand-700 font-mono text-xs">{s.icon}</td>
                      <td className="px-4 py-3.5 text-slate-600 text-xs">{s.features?.length || 0} features</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${s.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                          {s.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 flex items-center gap-1.5">
                        <button type="button" onClick={() => handleEdit(s._id)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-brand-600 transition-colors" title="Edit">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => handleDelete(s._id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > limit && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs sm:text-sm text-slate-600 font-mono">Page {page} of {Math.ceil(total / limit)}</p>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3.5 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 transition-colors">Previous</button>
            <button type="button" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage(page + 1)} className="px-3.5 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 transition-colors">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
