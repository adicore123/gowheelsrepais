import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, ChevronsUpDown, PackageOpen, Printer, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

export default function DataTable({ data }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [selectedRepair, setSelectedRepair] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const pageSize = 50;

  // Assume the keys of the first object are the columns (filter out 'id' or empty)
  const columns = useMemo(() => {
    if (!data || data.length === 0) return [];
    const keys = Object.keys(data[0]).filter(k => k !== 'id' && !k.startsWith('Unnamed'));
    return keys;
  }, [data]);

  const handleSort = (key) => {
    setCurrentPage(1);
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = null;
      key = null;
    }
    setSortConfig({ key, direction });
  };

  const handleColumnFilterChange = (column, value) => {
    setCurrentPage(1);
    setColumnFilters(prev => ({
      ...prev,
      [column]: value
    }));
  };

  const handleRowClick = (row) => {
    setSelectedRepair(row);
    toast.info(`מציג פרטי תיקון #${row['מספר']}`, {
      position: "bottom-center",
      autoClose: 1200,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: true,
      theme: "light",
    });
  };

  React.useEffect(() => {
    if (selectedRepair) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [selectedRepair]);

  const handlePrintRow = (e, row) => {
    e.stopPropagation();
    setSelectedRepair(row);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Global Filter
    if (globalFilter) {
      const lowerGlobal = globalFilter.toLowerCase();
      result = result.filter(row => 
        Object.values(row).some(val => 
          String(val).toLowerCase().includes(lowerGlobal)
        )
      );
    }

    // Column Filters
    Object.entries(columnFilters).forEach(([col, filterValue]) => {
      if (filterValue) {
        const lowerFilter = filterValue.toLowerCase();
        result = result.filter(row => 
          String(row[col] || '').toLowerCase().includes(lowerFilter)
        );
      }
    });

    // Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        
        const aNum = parseFloat(aVal);
        const bNum = parseFloat(bVal);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
        }

        const aStr = String(aVal || '').toLowerCase();
        const bStr = String(bVal || '').toLowerCase();
        
        if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, globalFilter, columnFilters, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedData.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedData, currentPage, pageSize]);

  const getStatusClass = (status) => {
    const str = String(status || '');
    if (str.includes('חדש')) return 'status-badge badge-new';
    if (str.includes('טיפול') || str.includes('עבודה')) return 'status-badge badge-progress';
    if (str.includes('ממתין') || str.includes('חלקים')) return 'status-badge badge-pending';
    if (str.includes('מוכן') || str.includes('הושלם') || str.includes('תוקן')) return 'status-badge badge-ready';
    return 'status-badge badge-delivered';
  };

  const formatCellValue = (col, value) => {
    if (col.includes('סטטוס')) {
      return <span className={getStatusClass(value)}>{value || '---'}</span>;
    }
    if (col === 'URL' && value) {
      return <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }} onClick={(e) => e.stopPropagation()}>צפייה</a>;
    }
    return value || '---';
  };

  return (
    <>
      <div className="controls-container">
        <div style={{ display: 'flex', flexGrow: 1, gap: '1rem', flexWrap: 'wrap' }}>
          <div className="global-search" style={{ flexGrow: 1, margin: 0, minWidth: '250px' }}>
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="חיפוש כללי בכל השדות..." 
              value={globalFilter}
              onChange={(e) => { setGlobalFilter(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <button 
            className="print-hide"
            onClick={() => setShowFilters(!showFilters)}
            style={{ 
              background: showFilters ? 'var(--accent-green)' : 'var(--white)', 
              color: showFilters ? 'var(--white)' : 'var(--text-main)', 
              border: `1px solid ${showFilters ? 'var(--accent-green)' : 'var(--border-color)'}`, 
              padding: '0 1.25rem', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              fontWeight: '600',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.2s',
              height: '48px'
            }}
          >
            <Filter size={18} />
            סינון מתקדם
          </button>
        </div>
        <div className="stats-card">
          <span>סה״כ תוצאות:</span>
          <span className="stats-value">{filteredAndSortedData.length}</span>
          <button 
            className="print-hide"
            onClick={() => window.print()} 
            style={{ marginRight: '1rem', background: 'var(--primary)', color: 'var(--white)', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Printer size={16} />
            הדפס טבלה
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0, marginBottom: 0 }}
            animate={{ height: 'auto', opacity: 1, marginBottom: '1.5rem' }}
            exit={{ height: 0, opacity: 0, marginBottom: 0 }}
            className="print-hide"
            style={{ overflow: 'hidden' }}
          >
            <div style={{ 
              background: 'var(--white)', 
              padding: '1.5rem', 
              borderRadius: '8px', 
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              {columns.map(col => (
                <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>{col}</label>
                  <input 
                    type="text" 
                    placeholder={`סנן לפי ${col}...`}
                    value={columnFilters[col] || ''}
                    onChange={(e) => handleColumnFilterChange(col, e.target.value)}
                    style={{ 
                      padding: '0.6rem 1rem', 
                      borderRadius: '6px', 
                      border: '1px solid var(--border-color)',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent-green)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th className="print-hide">פעולות</th>
              {columns.map(col => (
                <th key={col}>
                  <div className="th-content">
                    <div className="th-top" onClick={() => handleSort(col)} style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{col}</span>
                      {sortConfig.key === col ? (
                        sortConfig.direction === 'asc' ? 
                          <ChevronUp className="sort-icon active" size={16} /> : 
                          <ChevronDown className="sort-icon active" size={16} />
                      ) : (
                        <ChevronsUpDown className="sort-icon" size={16} />
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => (
                <motion.tr 
                  key={row.id || idx} 
                  onClick={() => handleRowClick(row)} 
                  className="clickable-row"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: Math.min(idx * 0.005, 0.1) }}
                >
                  <td className="print-hide" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={(e) => handlePrintRow(e, row)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--accent-green)',
                        padding: '0.25rem'
                      }}
                      title="הדפס טופס תיקון"
                    >
                      <Printer size={18} />
                    </button>
                  </td>
                  {columns.map(col => (
                    <td key={col}>{formatCellValue(col, row[col])}</td>
                  ))}
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1}>
                  <div className="empty-state">
                    <PackageOpen size={48} />
                    <h3>לא נמצאו נתונים התואמים לחיפוש</h3>
                    <p>נסה לשנות את מילות החיפוש או לנקות את הסינונים</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-controls" style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '1.5rem',
          padding: '1rem', 
          backgroundColor: 'var(--white)', 
          borderRadius: '8px', 
          marginTop: '1rem', 
          boxShadow: 'var(--shadow-sm)' 
        }}>
          <button 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
            disabled={currentPage === 1}
            style={{ 
              padding: '0.5rem 1rem', 
              borderRadius: '4px', 
              border: '1px solid var(--border)', 
              backgroundColor: currentPage === 1 ? 'var(--bg)' : 'var(--primary)', 
              color: currentPage === 1 ? 'var(--text-muted)' : 'var(--white)', 
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            הקודם
          </button>
          <span style={{ fontWeight: '500' }}>עמוד {currentPage} מתוך {totalPages}</span>
          <button 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
            disabled={currentPage === totalPages}
            style={{ 
              padding: '0.5rem 1rem', 
              borderRadius: '4px', 
              border: '1px solid var(--border)', 
              backgroundColor: currentPage === totalPages ? 'var(--bg)' : 'var(--primary)', 
              color: currentPage === totalPages ? 'var(--text-muted)' : 'var(--white)', 
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            הבא
          </button>
        </div>
      )}

      {/* Animated Details Modal */}
      <AnimatePresence>
        {selectedRepair && (
          <motion.div 
            className="modal-overlay" 
            onClick={() => setSelectedRepair(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div 
              className="modal-content" 
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
            >
              <div className="modal-header">
                <h2>פרטי תיקון #{selectedRepair['מספר']}</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <button 
                    className="print-btn print-hide"
                    onClick={() => window.print()}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    title="הדפס טופס"
                  >
                    <Printer size={20} />
                  </button>
                  <button className="close-btn print-hide" onClick={() => setSelectedRepair(null)}>&times;</button>
                </div>
              </div>
              <div className="modal-body">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>שם לקוח</label>
                    <span className="premium-detail-value">{selectedRepair['לקוח'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>טלפון</label>
                    <span className="premium-detail-value" dir="ltr" style={{ textAlign: 'right' }}>{selectedRepair['נייד'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>לקוח קצה</label>
                    <span className="premium-detail-value">{selectedRepair['שם לקוח קצה'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>אזור</label>
                    <span className="premium-detail-value">{selectedRepair['אזור'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>דגם</label>
                    <span className="premium-detail-value">{selectedRepair['דגם'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>מספר סידורי</label>
                    <span className="premium-detail-value">{selectedRepair['מספר סידורי'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>צבע הכלי</label>
                    <span className="premium-detail-value">{selectedRepair['צבע הכלי'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>טכנאי</label>
                    <span className="premium-detail-value">{selectedRepair['עובד'] || '---'}</span>
                  </div>
                  <div className="detail-item">
                    <label>תאריך</label>
                    <span className="premium-detail-value">{selectedRepair['תאריך'] || '---'}</span>
                  </div>
                  <div className="detail-item full-width">
                    <label>פירוט תקלה</label>
                    <div className="text-box">{selectedRepair['פירוט תקלה'] || 'אין תיאור'}</div>
                  </div>
                  <div className="detail-item full-width">
                    <label>סטאטוס קריאה</label>
                    <div className="text-box">{selectedRepair['סטאטוס קריאה'] || '---'}</div>
                  </div>
                  {selectedRepair['URL'] && (
                    <div className="detail-item full-width" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
                      <a 
                        href={selectedRepair['URL']} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: 'var(--primary)',
                          color: 'var(--white)',
                          padding: '0.75rem 1.5rem',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          fontWeight: '500',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)'
                        }}
                      >
                        <PackageOpen size={18} />
                        צפה במסמך המלא
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
