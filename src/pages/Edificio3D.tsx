import React, { useState } from 'react';
import { Box, ExternalLink, RefreshCw, Sparkles, Sun, CheckCircle, Building2, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { usePromotion } from '../context/PromotionContext';

export default function Edificio3D() {
  const { activePromotion, activePromotionId, selectPromotion } = usePromotion();
  const [iframeKey, setIframeKey] = useState(0);
  const [loading, setLoading] = useState(activePromotionId !== 'farnesio');

  const isFarnesio = activePromotionId === 'farnesio';
  const app3dUrl = isFarnesio
    ? 'https://lubens-farnesio.netlify.app/'
    : 'https://lubens-arroyo.netlify.app/';

  const handleSelectPromotion = (promoId: 'arroyo' | 'farnesio') => {
    selectPromotion(promoId);
    setLoading(promoId !== 'farnesio');
    setIframeKey(k => k + 1);
  };

  const handleRefresh = () => {
    if (isFarnesio) {
      handleOpenExternal();
      return;
    }
    setLoading(true);
    setIframeKey(k => k + 1);
  };

  const handleOpenExternal = () => {
    window.open(app3dUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-300">
      <PageHeader
        title="Edificio 3D Interactivo"
        icon={<Box size={24} strokeWidth={2.5} className="text-indigo-600" />}
        subtitle={
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-slate-500 text-sm font-medium">Maqueta 3D oficial de</span>
            <div className="inline-flex rounded-xl p-0.5 bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => handleSelectPromotion('arroyo')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activePromotionId === 'arroyo'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lubens Arroyo
              </button>
              <button
                type="button"
                onClick={() => handleSelectPromotion('farnesio')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activePromotionId === 'farnesio'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lubens Farnesio
              </button>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              En Vivo
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            {!isFarnesio && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleRefresh}
                className="bg-white shadow-xs hover:bg-slate-50"
                title="Recargar visor 3D"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Recargar</span>
              </Button>
            )}
            <Button
              type="button"
              onClick={handleOpenExternal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-2"
              title="Abrir a pantalla completa en pestaña nueva"
            >
              <ExternalLink size={16} />
              <span>Abrir en Pestaña Completa</span>
            </Button>
          </div>
        }
      />

      {/* Banner informativo de características */}
      <div className="bg-gradient-to-r from-indigo-50/90 via-sky-50/60 to-white rounded-2xl p-4 border border-indigo-100/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles size={18} />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-indigo-950">
              Estudio 3D & Simulación Solar — {activePromotion.name}
            </h4>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              Corte isométrico, recorridos solares por hora y estado de viviendas en tiempo real.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200/70">
            <Sun size={13} className="text-amber-500" /> Sol en Vivo
          </span>
          <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200/70">
            <Building2 size={13} className="text-indigo-500" /> {activePromotion.name}
          </span>
          <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200/70">
            <CheckCircle size={13} className="text-emerald-500" /> Viviendas 3D
          </span>
        </div>
      </div>

      {/* Visor 3D Embebido o Lanzador directo para Farnesio */}
      {isFarnesio ? (
        <Card noPadding className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 min-h-[520px] flex items-center justify-center p-6 sm:p-10">
          <div className="max-w-lg w-full text-center space-y-5">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-lg">
              <Box size={32} />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-400/20 px-3 py-1 rounded-full">
                <ShieldAlert size={13} />
                Visor externo (X-Frame-Options: SAMEORIGIN)
              </span>
              <h3 className="text-xl font-bold text-white">
                Maqueta 3D Interactiva — Lubens Farnesio
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                El servidor de <code className="text-emerald-300 font-semibold">lubens-farnesio.netlify.app</code> tiene habilitada la cabecera de seguridad <code className="text-slate-200">X-Frame-Options: SAMEORIGIN</code>, por lo que los navegadores bloquean mostrarlo incrustado dentro de otro dominio. Ábrelo directamente en una pestaña dedicada para usar el visor 3D completo.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                onClick={handleOpenExternal}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg px-6 py-3 flex items-center justify-center gap-2"
              >
                <ExternalLink size={17} />
                <span>Abrir Visor 3D de Farnesio</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSelectPromotion('arroyo')}
                className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white border border-white/15"
              >
                Ver Edificio 3D Lubens Arroyo
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card noPadding className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-slate-950 min-h-[680px]">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-xs text-white gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Box size={26} className="animate-bounce" />
              </div>
              <p className="font-bold text-sm text-slate-200">Cargando Edificio 3D de {activePromotion.name}...</p>
              <p className="text-xs text-slate-400">Preparando Three.js, texturas y geometrías</p>
            </div>
          )}
          <iframe
            key={`${iframeKey}-${activePromotionId}`}
            src={app3dUrl}
            title={`Edificio 3D ${activePromotion.name}`}
            onLoad={() => setLoading(false)}
            className="w-full h-[calc(100vh-230px)] min-h-[680px] border-none"
            allow="accelerometer; autoplay; camera; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
          />
        </Card>
      )}
    </div>
  );
}
