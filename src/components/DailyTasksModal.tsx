// src/components/DailyTasksModal.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Calendar,
  Clock,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Loader2,
  Sparkles,
  UserPlus,
  Phone,
  Mail
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface DailyTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Task {
  id: string;
  title: string;
  description: string;
  due_date: string;
  completed: boolean;
  priority: string;
  leads?: {
    name: string;
  };
}

interface NewLead {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  source: string | null;
  promocion_interes: 'arroyo' | 'farnesio' | 'ambas' | null;
  created_at: string;
  assigned_to: string | null;
}

const PROMO_LABELS: Record<string, { label: string; className: string }> = {
  arroyo: { label: 'Lubens Arroyo', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  farnesio: { label: 'Lubens Farnesio', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ambas: { label: 'Ambas', className: 'bg-purple-50 text-purple-700 border-purple-200' },
};

export const DailyTasksModal: React.FC<DailyTasksModalProps> = ({ isOpen, onClose }) => {
  const { isAdmin, commercialName } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newLeads, setNewLeads] = useState<NewLead[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;

    const fetchDailySummary = async () => {
      setLoading(true);
      try {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();

        let tasksQuery = supabase
          .from('agenda')
          .select(`
            *,
            leads!inner (
              name,
              assigned_to
            )
          `)
          .eq('completed', false)
          .gte('due_date', startOfDay)
          .lte('due_date', endOfDay)
          .order('due_date', { ascending: true });

        if (!isAdmin && commercialName) {
          tasksQuery = tasksQuery.eq('leads.assigned_to', commercialName);
        }

        const canFetchLeads = Boolean(commercialName) || isAdmin;
        let newLeadsPromise: Promise<{ data: any[] | null; error: any }> = Promise.resolve({
          data: [],
          error: null,
        });

        if (canFetchLeads) {
          let leadsQuery = supabase
            .from('leads')
            .select('id, name, phone, email, source, promocion_interes, created_at, assigned_to')
            .eq('status', 'new')
            .order('created_at', { ascending: false });

          if (commercialName) {
            leadsQuery = leadsQuery.eq('assigned_to', commercialName);
          }

          newLeadsPromise = leadsQuery as unknown as Promise<{ data: any[] | null; error: any }>;
        }

        const [tasksRes, leadsRes] = await Promise.all([tasksQuery, newLeadsPromise]);

        if (tasksRes.error) throw tasksRes.error;
        if (leadsRes.error) throw leadsRes.error;

        if (isMounted) {
          setTasks((tasksRes.data as Task[]) || []);
          setNewLeads((leadsRes.data as NewLead[]) || []);
        }
      } catch (err) {
        console.error('Error fetching daily tasks and new leads:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDailySummary();
    return () => {
      isMounted = false;
    };
  }, [isOpen, isAdmin, commercialName]);

  if (!isOpen) return null;

  const hasNewLeads = newLeads.length > 0;
  const hasTasks = tasks.length > 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-white/20">
        {/* Header con gradiente premium */}
        <div className="bg-gradient-to-r from-altavik-600 to-altavik-800 p-6 text-white relative">
          <div className="absolute top-0 right-0 p-4">
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-inner">
              <Calendar className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">Tu Agenda de Hoy</h2>
              <p className="text-altavik-100 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                <Sparkles size={12} /> {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto bg-slate-50/50 space-y-5">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-slate-400">
              <Loader2 className="animate-spin" size={32} />
              <p className="text-sm font-medium">Preparando tu agenda...</p>
            </div>
          ) : hasNewLeads || hasTasks ? (
            <>
              {/* SECCIÓN CLIENTES NUEVOS ASIGNADOS */}
              {hasNewLeads && (
                <div className="space-y-3">
                  <div className="bg-emerald-50 border border-emerald-200/80 p-4 rounded-2xl flex items-start gap-3">
                    <UserPlus className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-emerald-900 font-medium">
                        Tienes{' '}
                        <span className="font-black underline">
                          {newLeads.length === 1 ? '1 cliente nuevo' : `${newLeads.length} clientes nuevos`}
                        </span>{' '}
                        {newLeads.length === 1 ? 'asignado' : 'asignados'} pendiente{newLeads.length === 1 ? '' : 's'} de contactar.
                      </p>
                      {commercialName && (
                        <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                          Comercial: {commercialName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {newLeads.map((leadItem) => {
                      const promoBadge = leadItem.promocion_interes ? PROMO_LABELS[leadItem.promocion_interes] : null;
                      return (
                        <button
                          type="button"
                          key={leadItem.id}
                          onClick={() => {
                            navigate(`/leads?leadId=${leadItem.id}&promo=all`);
                            onClose();
                          }}
                          className="w-full text-left group bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all cursor-pointer flex items-center gap-3.5"
                        >
                          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center group-hover:bg-emerald-100 transition-colors shrink-0">
                            <UserPlus className="text-emerald-600" size={18} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">
                                {leadItem.name}
                              </h3>
                              <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Nuevo
                              </span>
                              {promoBadge && (
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${promoBadge.className}`}>
                                  {promoBadge.label}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2.5 mt-1 text-[11px] text-slate-500 font-medium truncate">
                              <span className="font-semibold text-slate-600">{leadItem.source || 'Directo'}</span>
                              {leadItem.phone && (
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500">
                                  <Phone size={10} className="text-slate-400" />
                                  {leadItem.phone}
                                </span>
                              )}
                              {!leadItem.phone && leadItem.email && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 truncate">
                                  <Mail size={10} className="text-slate-400" />
                                  {leadItem.email}
                                </span>
                              )}
                            </div>
                          </div>

                          <ChevronRight className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all shrink-0" size={20} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECCIÓN TAREAS DE AGENDA PARA HOY */}
              {hasTasks ? (
                <div className="space-y-3">
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
                    <p className="text-sm text-blue-700 font-medium">
                      Tienes{' '}
                      <span className="font-black underline">
                        {tasks.length === 1 ? '1 tarea' : `${tasks.length} tareas`}
                      </span>{' '}
                      pendiente{tasks.length === 1 ? '' : 's'} para hoy. ¡A por ello!
                    </p>
                  </div>

                  {tasks.map((task) => (
                    <button
                      type="button"
                      key={task.id}
                      onClick={() => {
                        navigate('/agenda');
                        onClose();
                      }}
                      className="w-full text-left group bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-altavik-200 transition-all cursor-pointer flex items-center gap-4"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-altavik-50 transition-colors">
                        <Clock className="text-slate-400 group-hover:text-altavik-500" size={18} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-800 truncate group-hover:text-altavik-600 transition-colors">
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          {task.leads && (
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                              {task.leads.name}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(task.due_date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="text-slate-300 group-hover:text-altavik-400 group-hover:translate-x-1 transition-all" size={20} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white border border-slate-100 text-xs text-slate-500 font-medium">
                  <CheckCircle2 className="text-emerald-500 shrink-0" size={16} />
                  <span>No tienes otras tareas programadas en agenda para hoy.</span>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center">
                <CheckCircle2 className="text-emerald-500" size={40} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">¡Todo al día!</h3>
                <p className="text-sm text-slate-500 max-w-[240px]">No tienes tareas programadas para hoy. Disfruta de la jornada.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-white border-t border-slate-100 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors"
          >
            Cerrar
          </button>
          {hasNewLeads && (
            <button
              type="button"
              onClick={() => {
                navigate('/leads?status=new&promo=all');
                onClose();
              }}
              className="flex-[1.5] py-3 px-4 rounded-2xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
            >
              Ver Clientes Nuevos
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              navigate('/agenda');
              onClose();
            }}
            className={`${hasNewLeads ? 'flex-1' : 'flex-[2]'} py-3 px-4 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all active:scale-[0.98]`}
          >
            {hasNewLeads ? 'Agenda' : 'Ir a la Agenda Completa'}
          </button>
        </div>
      </div>
    </div>
  );
};
