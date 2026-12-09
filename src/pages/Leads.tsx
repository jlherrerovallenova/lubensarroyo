// src/pages/Leads.tsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  ChevronRight,
  Loader2,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  FilterX,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Globe,
  Smartphone,
  Users,
  Plus,
  Phone,
  MapPin,
  FileSpreadsheet
} from 'lucide-react';
import { useDocuments } from '../hooks/useDocuments';
import { useLeads } from '../hooks/useLeads';
import { supabase } from '../lib/supabase';
import { CustomSelect, IdealistaIcon } from '../components/Shared';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import type { Database } from '../types/supabase';

// Modular Components
import CreateLeadModal from '../components/leads/CreateLeadModal';
import LeadDetailModal from '../components/leads/LeadDetailModal';
import EmailComposerModal from '../components/leads/EmailComposerModal';
import FeedbackEmailModal from '../components/leads/FeedbackEmailModal';
import { AppNotification } from '../components/AppNotification';
import { LeadListItem } from '../components/leads/LeadListItem';
import { STATUS_LABELS, STATUS_CONFIG } from '../components/leads/LeadStatus';
import { COMERCIALES, COMERCIALES_CONFIG } from '../constants/commercials';

import { usePromotion } from '../context/PromotionContext';
import { useAuth } from '../context/AuthContext';

type Lead = Database['public']['Tables']['leads']['Row'];
const ITEMS_PER_PAGE = 10;

export default function Leads() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin, commercialName } = useAuth();
  const { activePromotion, activePromotionId } = usePromotion();
  const { data: rawDocs = [] } = useDocuments();
  const availableDocs = rawDocs
    .filter(doc => doc.url)
    .map(doc => ({ name: doc.name, url: doc.url!, category: doc.category }));

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
  const statusFilter = searchParams.get('status') || '';
  const sourceFilter = searchParams.get('source') || '';
  const promocionFilter = searchParams.get('promo') || activePromotionId;
  const rawAssignedFilter = searchParams.get('comercial') || '';
  // Si no es admin, SIEMPRE forzar el filtro a su propio comercial
  const assignedFilter = isAdmin ? rawAssignedFilter : (commercialName || 'unassigned');
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<'name' | 'created_at' | 'client_quality_rating'>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [emailLead, setEmailLead] = useState<Lead | null>(null);
  const [initialMethod, setInitialMethod] = useState<'email' | 'whatsapp'>('email');
  const [initialTemplate, setInitialTemplate] = useState<'first_contact' | undefined>(undefined);
  const [selectedLeadForFeedback, setSelectedLeadForFeedback] = useState<Lead | null>(null);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  const leadIdParam = searchParams.get('leadId');

  useEffect(() => {
    if (!leadIdParam) return;
    let isMounted = true;

    const openLeadFromParam = async () => {
      try {
        const { data: leadRow, error } = await supabase
          .from('leads')
          .select('*')
          .eq('id', leadIdParam)
          .maybeSingle();

        if (!error && leadRow && isMounted) {
          if (isAdmin || !commercialName || leadRow.assigned_to === commercialName) {
            setSelectedLead(leadRow);
          }
          const nextParams = new URLSearchParams(searchParams);
          nextParams.delete('leadId');
          setSearchParams(nextParams, { replace: true });
        }
      } catch (err) {
        console.error('Error opening lead from URL param:', err);
      }
    };

    openLeadFromParam();
    return () => {
      isMounted = false;
    };
  }, [leadIdParam, isAdmin, commercialName, searchParams, setSearchParams]);

  const [notification, setNotification] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({ show: false, title: '', message: '', type: 'success' });

  const { data, isLoading: loading, refetch } = useLeads({
    page,
    pageSize: ITEMS_PER_PAGE,
    searchTerm,
    statusFilter,
    sourceFilter,
    promocionFilter,
    assignedFilter,
    sortField,
    sortDirection
  });

  const leads = data?.leads || [];
  const totalLeads = data?.totalCount || 0;

  const handleSort = (field: 'name' | 'created_at' | 'client_quality_rating') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // react-doctor-disable-next-line no-impure-state-updater
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const showMsg = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    setNotification({ show: true, type, title, message });
  };

  const handleCompose = (lead: Lead, method: 'email' | 'whatsapp', template?: 'first_contact') => {
    // react-doctor-disable-next-line no-impure-state-updater
    setInitialMethod(method);
    // react-doctor-disable-next-line no-impure-state-updater
    setInitialTemplate(template);
    // react-doctor-disable-next-line no-impure-state-updater
    setEmailLead(lead);
  };

  const updateURLParams = (key: string, value: string) => {
    if (value) searchParams.set(key, value);
    else searchParams.delete(key);
    setSearchParams(searchParams, { replace: true });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPage(1);
    updateURLParams('search', value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = searchTerm !== '' || statusFilter !== '' || sourceFilter !== '' || assignedFilter !== '' || promocionFilter !== activePromotionId;
  const totalPages = Math.ceil(totalLeads / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6 w-full animate-in fade-in duration-500">
      <PageHeader 
        title="Mis Clientes"
        icon={<Users strokeWidth={3} size={24} />}
        subtitle={
          <p className="text-slate-500 text-sm font-medium flex items-center gap-2 mt-1">
            <span className="tabular-nums font-bold text-altavik-600 bg-altavik-50 px-2 py-0.5 rounded-lg border border-altavik-100">
              {totalLeads}
            </span> 
            contactos registrados {hasActiveFilters && `(filtrados)`}
          </p>
        }
        actions={
          <>
            <Button type="button" onClick={() => setIsCreateModalOpen(true)} size="lg">
              <Plus size={18} strokeWidth={3} />
              Nuevo Contacto
            </Button>
          </>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] mb-6">
        <div className="flex flex-col xl:flex-row gap-3 items-center p-3">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-altavik-600 transition-colors" strokeWidth={2.5} size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre, email o teléfono..."
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200/50 rounded-xl text-sm focus:ring-4 focus:ring-altavik-500/10 focus:border-altavik-500 transition-all outline-none"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>

          <div className="flex flex-wrap items-center w-full xl:w-auto gap-2.5">
            <CustomSelect
              className="flex-1 sm:flex-none sm:w-auto min-w-[170px]"
              value={promocionFilter}
              onChange={(val) => { setPage(1); updateURLParams('promo', val); }}
              placeholder="Promoción"
              options={[
                { id: activePromotionId, label: `Interés: ${activePromotion.name}` },
                { id: activePromotionId === 'arroyo' ? 'farnesio' : 'arroyo', label: `Interés: ${activePromotionId === 'arroyo' ? 'Lubens Farnesio' : 'Lubens Arroyo'}` },
                { id: 'ambas', label: 'Interés: Ambas' },
                { id: 'all', label: 'Todos los Clientes' }
              ]}
            />

            <CustomSelect
              className="flex-1 sm:flex-none sm:w-auto min-w-[155px]"
              value={statusFilter}
              onChange={(val) => { setPage(1); updateURLParams('status', val); }}
              placeholder="Todos los Estados"
              options={[
                { id: '', label: 'Todos los Estados' },
                ...Object.entries(STATUS_LABELS).map(([id, label]) => ({ id, label, dotColor: STATUS_CONFIG[id]?.dot }))
              ]}
            />

            <CustomSelect
              className="flex-1 sm:flex-none sm:w-auto min-w-[150px]"
              value={sourceFilter}
              onChange={(val) => { setPage(1); updateURLParams('source', val); }}
              placeholder="Cualquier Origen"
              options={[
                { id: '', label: 'Cualquier Origen' },
                { id: 'Importado', label: 'Importado', icon: FileSpreadsheet, color: 'text-amber-500' },
                { id: 'Idealista', label: 'Idealista', icon: IdealistaIcon, color: 'text-[#deff30]' },
                { id: 'Web', label: 'Web', icon: Globe, color: 'text-blue-500' },
                { id: 'Google SEM', label: 'Google SEM', icon: Search, color: 'text-blue-600' },
                { id: 'Redes Sociales', label: 'Redes Sociales', icon: Smartphone, color: 'text-purple-500' },
                { id: 'Referido', label: 'Referido', icon: Users, color: 'text-emerald-500' },
                { id: 'Llamada', label: 'Llamada', icon: Phone, color: 'text-green-500' },
                { id: 'Valla', label: 'Valla', icon: MapPin, color: 'text-orange-500' }
              ]}
            />

            {isAdmin && (
              <CustomSelect
                className="flex-1 sm:flex-none sm:w-auto min-w-[175px]"
                value={assignedFilter}
                onChange={(val) => { setPage(1); updateURLParams('comercial', val); }}
                placeholder="Todos los Comerciales"
                options={[
                  { id: '', label: 'Todos los Comerciales' },
                  ...COMERCIALES.map(c => ({
                    id: c,
                    label: c,
                    dotColor: COMERCIALES_CONFIG[c]?.dotColor
                  })),
                  { id: 'unassigned', label: 'Sin Asignar' }
                ]}
              />
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 aspect-square p-0 w-11 h-11 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 border border-emerald-200/80 transition-all flex items-center justify-center shadow-xs active:scale-95"
                title="Limpiar filtros"
              >
                <FilterX strokeWidth={2.5} size={20} />
              </button>
            )}
          </div>
        </div>
      </div>

      <Card noPadding className="min-h-[500px] flex flex-col relative z-20">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
            <Loader2 className="animate-spin" size={40} />
            <p className="font-medium animate-pulse">Cargando base de datos...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300"><Search size={24} /></div>
            <p className="text-slate-500 font-medium text-center px-4">{hasActiveFilters ? "No hay clientes que coincidan." : "No hay clientes registrados."}</p>
            {hasActiveFilters && <button type="button" onClick={clearFilters} className="text-altavik-600 font-bold text-sm mt-4 hover:underline px-4 py-2 bg-altavik-50 rounded-lg">Limpiar filtros</button>}
          </div>
        ) : (
          <div className="flex-1 overflow-x-auto custom-scrollbar">
            <div className="md:min-w-[1080px]">
              <div className="grid md:grid-cols-[22fr_13fr_13fr_19fr_10fr_11fr_10fr_12fr] gap-3 px-6 py-3.5 bg-altavik-600 text-white text-[10px] font-black uppercase tracking-widest border-b border-altavik-700 hidden md:grid rounded-t-2xl shadow-sm">
                <div className={`flex items-center justify-start pl-2 gap-1 cursor-pointer select-none transition-colors ${sortField === 'name' ? 'text-white font-bold' : 'hover:text-white/80 text-white/90'}`} onClick={() => handleSort('name')}>
                  Cliente
                  {sortField === 'name' ? (sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-50" />}
                </div>
                <div className="flex items-center justify-center">Comercial</div>
                <div className="flex items-center justify-center">Teléfono</div>
                <div className="flex items-center justify-center">Email</div>
                <div className="flex items-center justify-center">Origen</div>
                <div className="flex items-center justify-center">Estado</div>
                <div className={`flex items-center justify-center gap-1 cursor-pointer select-none transition-colors ${sortField === 'created_at' ? 'text-white font-bold' : 'hover:text-white/80 text-white/90'}`} onClick={() => handleSort('created_at')}>
                  Alta
                  {sortField === 'created_at' ? (sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} className="opacity-50" />}
                </div>
                <div className="flex items-center justify-center">Acciones</div>
              </div>

              {leads.map((lead) => (
                <LeadListItem 
                  key={lead.id} 
                  lead={lead} 
                  isSelected={selectedLead?.id === lead.id} 
                  onClick={() => setSelectedLead(lead)} 
                  onCompose={handleCompose}
                  onSendFeedback={(l) => {
                    setSelectedLeadForFeedback(l);
                    setIsFeedbackModalOpen(true);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {totalLeads > 0 && (
          <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Mostrando {leads.length} de {totalLeads}</span>
            <div className="flex items-center gap-1 md:gap-2">
              <button type="button" onClick={() => setPage(1)} disabled={page === 1} className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-50"><ChevronsLeft size={16} /></button>
              <button type="button" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-50"><ChevronLeft size={16} /></button>
              <span className="text-xs font-bold text-slate-700 px-2">{page} / {totalPages || 1}</span>
              <button type="button" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-50"><ChevronRight size={16} /></button>
              <button type="button" onClick={() => setPage(totalPages)} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-50"><ChevronsRight size={16} /></button>
            </div>
          </div>
        )}
      </Card>

      {isCreateModalOpen && (
        <CreateLeadModal 
          isOpen={isCreateModalOpen} 
          onClose={() => setIsCreateModalOpen(false)} 
          defaultPromotionId={activePromotionId}
          onSuccess={() => { refetch(); showMsg('success', '¡Completado!', 'Cliente creado.'); }} 
        />
      )}
      {selectedLead && <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} onUpdate={(del) => { refetch(); showMsg(del ? 'success' : 'info', del ? 'Borrado' : 'Actualizado', del ? 'Cliente borrado.' : 'Cambios guardados.'); }} />}
      {emailLead && <EmailComposerModal isOpen={!!emailLead} onClose={() => { setEmailLead(null); setInitialTemplate(undefined); }} leadId={emailLead.id} leadName={emailLead.name!} leadEmail={emailLead.email} leadPhone={emailLead.phone} availableDocs={availableDocs} onSentSuccess={() => showMsg('success', 'Mensaje enviado', 'Registrado.')} initialMethod={initialMethod} initialTemplate={initialTemplate} />}
      {notification.show && <AppNotification title={notification.title} message={notification.message} type={notification.type} onClose={() => setNotification({ ...notification, show: false })} />}
      {selectedLeadForFeedback && (
        <FeedbackEmailModal
          isOpen={isFeedbackModalOpen}
          onClose={() => setSelectedLeadForFeedback(null)}
          lead={selectedLeadForFeedback}
          onSuccess={() => { refetch(); showMsg('success', '¡Completado!', 'Encuesta enviada.'); }}
        />
      )}
    </div>
  );
}