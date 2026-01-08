/**
 * Componente LoadingSpinner
 * Muestra un indicador visual de carga mientras se procesan datos
 * No recibe props - es un componente presentacional puro
 */
function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner animado */}
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        
        {/* Texto descriptivo */}
        <p className="text-gray-600 text-lg">Cargando recordatorios...</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;