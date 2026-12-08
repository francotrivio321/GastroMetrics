const Spinner = ({ mensaje = "Cargando..." }) => (
  <div className="flex flex-col items-center justify-center py-12 gap-3" role="status" aria-live="polite">
    <div className="w-10 h-10 border-4 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin" />
    <p className="text-sm font-medium text-[#57534E]">{mensaje}</p>
  </div>
);

export default Spinner;
