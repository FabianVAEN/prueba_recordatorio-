/**
 * Componente Alert
 * Muestra mensajes de feedback al usuario (éxito, error, advertencia, info)
 * 
 * @param {Object} props
 * @param {string} props.type - Tipo de alerta: 'success', 'error', 'warning', 'info'
 * @param {string} props.message - Mensaje a mostrar
 * @param {Function} props.onClose - Callback para cerrar la alerta
 */
function Alert({ type, message, onClose }) {
  // Si no hay mensaje, no renderizar nada
  if (!message) return null;

  // Definir colores según el tipo de alerta
  const colors = {
    success: 'bg-green-50 border-green-400 text-green-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
    info: 'bg-blue-50 border-blue-400 text-blue-800',
  };

  // Iconos según el tipo
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  return (
    <div 
      className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg border-l-4 shadow-lg ${colors[type]} animate-fade-in`}
      role="alert"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Icono */}
        <span className="text-2xl flex-shrink-0">
          {icons[type]}
        </span>
        
        {/* Mensaje */}
        <p className="flex-1 text-sm font-medium">
          {message}
        </p>
        
        {/* Botón de cierre */}
        <button
          onClick={onClose}
          className="flex-shrink-0 text-xl hover:opacity-70 transition-opacity"
          aria-label="Cerrar alerta"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default Alert;