import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, CheckCircle, Clock } from 'lucide-react';

const Notifications: React.FC = () => {
  const { notifications, markAsRead, loading } = useNotifications();

  const handleMarkRead = async (id: string) => {
    await markAsRead(id);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="notifications-page-container">
      <h1>Campus Notifications Center</h1>

      {notifications.length === 0 ? (
        <div className="empty-notifications glass-panel">
          <Bell size={48} className="empty-icon" />
          <p>You have no notifications at this time.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`notification-card glass-panel ${notif.isRead ? 'read' : 'unread'}`}
            >
              <div className="notif-header">
                <div className="title-block">
                  {!notif.isRead && <span className="unread-dot"></span>}
                  <h3>{notif.title}</h3>
                </div>
                <div className="time-block">
                  <Clock size={14} />
                  <span>{new Date(notif.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="notif-message">{notif.message}</p>
              
              {!notif.isRead && (
                <button
                  onClick={() => handleMarkRead(notif._id)}
                  className="btn btn-secondary mark-read-btn"
                >
                  <CheckCircle size={14} />
                  <span>Mark as Read</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .notifications-page-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .notifications-page-container h1 {
          font-size: 1.5rem;
        }
        
        .empty-notifications {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
          text-align: center;
          gap: 16px;
        }
        .empty-icon {
          color: var(--text-dim);
        }
        
        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .notification-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: all var(--transition-fast);
        }
        .notification-card.unread {
          border-left: 4px solid var(--primary);
          background: rgba(99, 102, 241, 0.02);
        }
        .notification-card.read {
          opacity: 0.8;
        }
        .notif-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .title-block {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .unread-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--primary);
          box-shadow: 0 0 6px var(--primary);
        }
        .notif-header h3 {
          font-size: 1.05rem;
          color: var(--text-primary);
        }
        .time-block {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          color: var(--text-dim);
        }
        .notif-message {
          font-size: 0.95rem;
          color: var(--text-muted);
        }
        .mark-read-btn {
          align-self: flex-end;
          padding: 6px 12px;
          font-size: 0.8rem;
          height: 32px;
        }
      `}</style>
    </div>
  );
};

export default Notifications;
