import { useState, useEffect } from 'react';

/**
 * Componente ReminderForm
 * Formulario para crear y editar recordatorios
 * 
 * @param {Object} props
 * @param {Object|null} props.reminder - Recordatorio a editar (null para crear nuevo)
 * @param {Function} props.onSubmit - Callback cuando se envía el formulario
 * @param {Function} props.onCancel - Callback para cancelar la edición
 */
function ReminderForm({ reminder, onSubmit, onCancel }) {
  // Estado del formulario - almacena todos los valores de los campos
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_at: '',
    priority: 'MEDIUM',
    status: 'PENDING'
  });

  // Estado para almacenar errores de validación
  const [errors, setErrors] = useState({});
  
  // Estado para deshabilitar el botón mientras se envía
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * useEffect para prellenar el formulario cuando se está editando
   * Se ejecuta cuando cambia 'reminder'
   */
  useEffect(() => {
    if (reminder) {
      // Si hay un recordatorio, llenar el formulario con sus datos
      setFormData({
        title: reminder.title || '',
        description: reminder.description || '',
        due_at: formatDateTimeForInput(reminder.due_at),
        priority: reminder.priority || 'MEDIUM',
        status: reminder.status || 'PENDING'
      });
    }
  }, [reminder]);

  /**
   * Formatea una fecha ISO a formato datetime-local del input
   * Ejemplo: "2024-01-15T10:30:00" -> "2024-01-15T10:30"
   */
  function formatDateTimeForInput(dateString) {
    if (!dateString) return '';
    // Tomar solo los primeros 16 caracteres (YYYY-MM-DDTHH:MM)
    return dateString.slice(0, 16);
  }

  /**
   * Maneja cambios en los campos del formulario
   * Se ejecuta cada vez que el usuario escribe o selecciona algo
   */
  function handleChange(e) {
    const { name, value } = e.target;
    
    // Actualizar el estado del formulario
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar el error del campo si existía
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }

  /**
   * Valida todos los campos del formulario
   * Retorna true si todo es válido, false si hay errores
   */
  function validate() {
    const newErrors = {};
    
    // Validar título
    if (!formData.title.trim()) {
      newErrors.title = 'El título es requerido';
    } else if (formData.title.length < 3) {
      newErrors.title = 'El título debe tener al menos 3 caracteres';
    } else if (formData.title.length > 80) {
      newErrors.title = 'El título no puede exceder 80 caracteres';
    }
    
    // Validar descripción (opcional pero con límite)
    if (formData.description && formData.description.length > 300) {
      newErrors.description = 'La descripción no puede exceder 300 caracteres';
    }
    
    // Validar fecha
    if (!formData.due_at) {
      newErrors.due_at = 'La fecha de vencimiento es requerida';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Maneja el envío del formulario
   */
  async function handleSubmit(e) {
    e.preventDefault(); // Prevenir el comportamiento por defecto del form
    
    // Validar antes de enviar
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Preparar los datos para enviar
      const dataToSend = {
        ...formData,
        // Asegurarse de que due_at esté en formato ISO completo
        due_at: formData.due_at ? new Date(formData.due_at).toISOString() : null
      };

      // Llamar al callback onSubmit que viene desde App
      await onSubmit(dataToSend);
      
    } catch (error) {
      console.error('Error al enviar formulario:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header del modal */}
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-2xl font-bold">
            {reminder ? 'Editar Recordatorio' : 'Nuevo Recordatorio'}
          </h2>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Campo: Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ej: Reunión con el equipo"
            />
            {/* Contador de caracteres */}
            <div className="flex justify-between items-center mt-1">
              <span className={`text-xs ${errors.title ? 'text-red-600' : 'text-gray-500'}`}>
                {errors.title || ''}
              </span>
              <span className="text-xs text-gray-500">
                {formData.title.length}/80
              </span>
            </div>
          </div>

          {/* Campo: Descripción */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Detalles adicionales (opcional)"
            />
            {/* Contador de caracteres */}
            <div className="flex justify-between items-center mt-1">
              <span className={`text-xs ${errors.description ? 'text-red-600' : 'text-gray-500'}`}>
                {errors.description || ''}
              </span>
              <span className="text-xs text-gray-500">
                {formData.description.length}/300
              </span>
            </div>
          </div>

          {/* Campo: Fecha y Hora */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha y Hora de Vencimiento *
            </label>
            <input
              type="datetime-local"
              name="due_at"
              value={formData.due_at}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.due_at ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.due_at && (
              <p className="text-xs text-red-600 mt-1">{errors.due_at}</p>
            )}
          </div>

          {/* Campos en Grid: Prioridad y Estado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Campo: Prioridad */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prioridad
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="LOW">Baja</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
              </select>
            </div>

            {/* Campo: Estado */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="PENDING">Pendiente</option>
                <option value="DONE">Completado</option>
                <option value="CANCELED">Cancelado</option>
              </select>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSubmitting 
                ? 'Guardando...' 
                : reminder ? 'Actualizar Recordatorio' : 'Crear Recordatorio'
              }
            </button>
            
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReminderForm;