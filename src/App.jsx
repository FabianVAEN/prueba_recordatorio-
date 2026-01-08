import { useState, useEffect } from 'react';
import { reminderService } from './services/api';
import ReminderForm from './components/ReminderForm';
import Alert from './components/Alert';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  // ==================== ESTADOS ====================
  
  // Lista de recordatorios
  const [reminders, setReminders] = useState([]);
  
  // Estado de carga
  const [loading, setLoading] = useState(true);
  
  // Control del modal (null = cerrado, 'create' = crear, objeto = editar)
  const [modalState, setModalState] = useState(null);
  
  // Alertas para mostrar al usuario
  const [alert, setAlert] = useState({ type: '', message: '' });
  
  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  // ==================== EFECTOS ====================
  
  /**
   * Cargar recordatorios al montar el componente
   */
  useEffect(() => {
    loadReminders();
  }, []);

  /**
   * Auto-ocultar alertas después de 5 segundos
   */
  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => {
        setAlert({ type: '', message: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // ==================== FUNCIONES DE CARGA ====================
  
  /**
   * Cargar todos los recordatorios desde la API
   */
  async function loadReminders() {
    try {
      setLoading(true);
      const response = await reminderService.getAll();
      setReminders(response.data || []);
      setHasActiveFilters(false);
    } catch (error) {
      showAlert('error', 'Error al cargar los recordatorios');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // ==================== FUNCIONES DE MODAL ====================
  
  /**
   * Abrir modal para crear nuevo recordatorio
   */
  function handleCreate() {
    setModalState('create');
  }

  /**
   * Abrir modal para editar un recordatorio existente
   */
  function handleEdit(reminder) {
    setModalState(reminder);
  }

  /**
   * Cerrar el modal
   */
  function handleCloseModal() {
    setModalState(null);
  }

  // ==================== FUNCIONES CRUD ====================
  
  /**
   * Guardar recordatorio (crear o actualizar)
   */
  async function handleSubmit(reminderData) {
    try {
      if (modalState === 'create') {
        // Crear nuevo
        await reminderService.create(reminderData);
        showAlert('success', 'Recordatorio creado exitosamente');
      } else {
        // Actualizar existente
        await reminderService.update(modalState.id, reminderData);
        showAlert('success', 'Recordatorio actualizado exitosamente');
      }
      
      // Recargar la lista y cerrar modal
      await loadReminders();
      handleCloseModal();
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al guardar el recordatorio';
      showAlert('error', errorMessage);
      console.error(error);
    }
  }

  /**
   * Eliminar un recordatorio
   */
  async function handleDelete(id) {
    // Confirmar antes de eliminar
    const confirmed = window.confirm('¿Estás seguro de que deseas eliminar este recordatorio?');
    
    if (!confirmed) return;

    try {
      await reminderService.delete(id);
      showAlert('success', 'Recordatorio eliminado exitosamente');
      
      // Recargar la lista
      await loadReminders();
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al eliminar el recordatorio';
      showAlert('error', errorMessage);
      console.error(error);
    }
  }

  // ==================== FUNCIONES DE FILTROS ====================
  
  /**
   * Buscar por título
   */
  async function handleSearch(e) {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      showAlert('warning', 'Por favor ingresa un término de búsqueda');
      return;
    }

    try {
      setLoading(true);
      const response = await reminderService.searchByTitle(searchTerm);
      setReminders(response.data || []);
      setHasActiveFilters(true);
      showAlert('info', `Se encontraron ${response.data?.length || 0} resultados`);
    } catch (error) {
      showAlert('error', 'Error al buscar recordatorios');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Filtrar por estado
   */
  async function handleStatusFilter(e) {
    const status = e.target.value;
    setStatusFilter(status);

    if (!status) {
      loadReminders();
      return;
    }

    try {
      setLoading(true);
      const response = await reminderService.findByStatus(status);
      setReminders(response.data || []);
      setHasActiveFilters(true);
    } catch (error) {
      showAlert('error', 'Error al filtrar por estado');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Filtrar por prioridad
   */
  async function handlePriorityFilter(e) {
    const priority = e.target.value;
    setPriorityFilter(priority);

    if (!priority) {
      loadReminders();
      return;
    }

    try {
      setLoading(true);
      const response = await reminderService.findByPriority(priority);
      setReminders(response.data || []);
      setHasActiveFilters(true);
    } catch (error) {
      showAlert('error', 'Error al filtrar por prioridad');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Limpiar todos los filtros
   */
  function handleClearFilters() {
    setSearchTerm('');
    setStatusFilter('');
    setPriorityFilter('');
    loadReminders();
  }

  // ==================== FUNCIONES DE UTILIDAD ====================
  
  /**
   * Mostrar alerta al usuario
   */
  function showAlert(type, message) {
    setAlert({ type, message });
  }

  /**
   * Formatear fecha para mostrar
   */
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Obtener badge de estado temporal (vencido, próximo, normal)
   */
  function getTimeBadge(dueDate, status) {
    if (status !== 'PENDING') return null;

    const now = new Date();
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Vencido</span>;
    } else if (diffDays <= 7) {
      return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Próximo</span>;
    }
    return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Normal</span>;
  }

  /**
   * Obtener estilos para badge de prioridad
   */
  function getPriorityBadge(priority) {
    const styles = {
      LOW: 'bg-blue-100 text-blue-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      LOW: 'Baja',
      MEDIUM: 'Media',
      HIGH: 'Alta'
    };

    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[priority]}`}>
        {labels[priority]}
      </span>
    );
  }

  /**
   * Obtener estilos para badge de estado
   */
  function getStatusBadge(status) {
    const styles = {
      PENDING: 'bg-gray-100 text-gray-800',
      DONE: 'bg-green-100 text-green-800',
      CANCELED: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      PENDING: 'Pendiente',
      DONE: 'Completado',
      CANCELED: 'Cancelado'
    };

    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  }

  // ==================== RENDERIZADO ====================
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      
      {/* Alerta */}
      <Alert 
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      {/* Header / Navbar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-indigo-600">📝 Gestor de Recordatorios</h1>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Nuevo Recordatorio
            </button>
          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Barra de Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Búsqueda por título */}
            <form onSubmit={handleSearch} className="md:col-span-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por título..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  🔍 Buscar
                </button>
              </div>
            </form>

            {/* Filtro por estado */}
            <select
              value={statusFilter}
              onChange={handleStatusFilter}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los estados</option>
              <option value="PENDING">Pendiente</option>
              <option value="DONE">Completado</option>
              <option value="CANCELED">Cancelado</option>
            </select>

            {/* Filtro por prioridad */}
            <select
              value={priorityFilter}
              onChange={handlePriorityFilter}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todas las prioridades</option>
              <option value="LOW">Baja</option>
              <option value="MEDIUM">Media</option>
              <option value="HIGH">Alta</option>
            </select>
          </div>

          {/* Botón limpiar filtros */}
          {hasActiveFilters && (
            <div className="mt-4">
              <button
                onClick={handleClearFilters}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                ✕ Limpiar filtros
              </button>
            </div>
          )}
        </div>

        {/* Contenido: Loading, Lista Vacía o Tabla */}
        {loading ? (
          <LoadingSpinner />
        ) : reminders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">No hay recordatorios</h2>
            <p className="text-gray-500 mb-6">Comienza creando tu primer recordatorio</p>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              + Crear Primer Recordatorio
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado Temporal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Título
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descripción
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vencimiento
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Prioridad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reminders.map((reminder) => (
                    <tr key={reminder.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getTimeBadge(reminder.due_at, reminder.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {reminder.title}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {reminder.description || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(reminder.due_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getPriorityBadge(reminder.priority)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(reminder.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(reminder)}
                            className="text-indigo-600 hover:text-indigo-900 font-medium"
                            title="Editar"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => handleDelete(reminder.id)}
                            className="text-red-600 hover:text-red-900 font-medium"
                            title="Eliminar"
                          >
                            ✕
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white shadow-md mt-12">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-gray-600">
          <p>Sistema de Gestión de Recordatorios © 2026</p>
        </div>
      </footer>

      {/* Modal de Formulario */}
      {modalState && (
        <ReminderForm
          reminder={modalState === 'create' ? null : modalState}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      )}
    </div>
  );
}

export default App;